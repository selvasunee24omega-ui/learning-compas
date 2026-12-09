import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { release, stage } from '../.inquiry-test/content.js'
import { loadGraph, lookup, runtimeGraph } from '../.inquiry-test/question-led/knowledgeGraph.js'
import { runRetrieval } from '../.inquiry-test/retrieval/pipeline.js'
import { inspectScienceMatrix } from '../scripts/inspect-science-matrix.mjs'

const staging = name => JSON.parse(readFileSync(new URL('../content/staging/' + name + '.json', import.meta.url), 'utf8'))
const science = stage(staging('science-concepts-v1'))
const math = stage(staging('math-v1'))
const matrix = staging('science-matrix-review')
const reconciliation = staging('science-matrix-reconciliation')
const rowById = new Map(matrix.rows.map(row => [row.row, row]))
const scienceIds = new Set(science.concepts.map(concept => concept.id))
const mathIds = new Set(math.concepts.map(concept => concept.id))

test('science staging uses stable namespaced identifiers and accounts for each source row exactly once', () => {
  const relation = { foundation:'supports', depth:'related_to', related:'related_to', application:'applies_in' }
  const dispositions = []
  assert.ok(science.concepts.every(concept => concept.id === concept.candidateCanonical && concept.status === 'draft'))
  assert.ok([...scienceIds].every(id => /^science:SCI-[A-Z]+-\d{3}$/.test(id) && !mathIds.has(id)))

  for (const edge of science.edges) {
    const row = rowById.get(Number(/^matrix row (\d+);/.exec(edge.sourceRow)?.[1]))
    assert.ok(row)
    assert.equal(row.blocked, false)
    assert.equal(edge.status, 'draft')
    assert.deepEqual([edge.from, edge.to, edge.type], ['science:' + row.from, 'science:' + row.to, relation[row.relation]])
    assert.ok(scienceIds.has(edge.from) && scienceIds.has(edge.to))
    dispositions.push(row.row)
  }

  for (const edge of reconciliation.cross) {
    const row = rowById.get(edge.row)
    assert.ok(row)
    assert.equal(row.blocked, false)
    assert.equal(edge.status, 'draft')
    assert.deepEqual([edge.from, edge.to, edge.type], ['science:' + row.from, 'math:' + row.to, relation[row.relation]])
    assert.ok(scienceIds.has(edge.from) && mathIds.has(edge.to))
    dispositions.push(row.row)
  }

  const held = new Set(reconciliation.held)
  assert.ok(matrix.rows.filter(row => row.blocked).every(row => held.has(row.row)))
  assert.deepEqual([...dispositions, ...reconciliation.held].sort((a, b) => a - b), [...rowById.keys()].sort((a, b) => a - b))
})

test('cross-domain review groups the repeated source pair and keeps every candidate out of runtime', () => {
  const endpointReview = staging('science-cross-domain-endpoint-review')
  const semanticReview = staging('science-cross-domain-semantic-review')
  assert.equal(endpointReview.status, 'draft')
  assert.equal(semanticReview.status, 'draft')
  assert.equal(endpointReview.cross.length, 13)
  assert.deepEqual(endpointReview.cross.flatMap(edge => edge.sourceRows).sort((a, b) => a - b),
    reconciliation.cross.map(edge => edge.row).sort((a, b) => a - b))
  assert.ok(endpointReview.held.every(record => record.status === 'draft' && record.runtimeEligible !== true))
  assert.ok([...semanticReview.math, ...semanticReview.other].every(record => record.runtimeEligible === false))

  const knownIds = new Set([
    ...[...scienceIds].map(id => id.slice('science:'.length)),
    ...[...mathIds].map(id => id.slice('math:'.length)),
  ])
  const result = inspectScienceMatrix(matrix, knownIds)
  assert.equal(result.issues.filter(issue => issue.kind === 'unresolved-endpoint').length, 35)
  assert.equal(result.issues.filter(issue => issue.kind === 'quarantined').length, 11)
  assert.deepEqual(result.runtimeEdges, [])
})

test('draft science remains unavailable to the reviewed inquiry graph and retrieval pipeline', () => {
  const first = science.concepts[0]
  const question = first.label
  const record = {
    question, status:'draft', source:science.source,
    answer:'Fixture answer', mechanism:'Fixture mechanism', evidence:'Fixture evidence', uncertainty:'Fixture uncertainty',
  }
  const graph = loadGraph({
    version:science.version,
    nodes:[{ id:first.id, aliases:[question], record }],
    edges:[],
  }, scienceIds)
  assert.deepEqual(lookup(graph, question), [])
  assert.deepEqual(lookup(runtimeGraph, question), [])

  const projected = release(science)
  const result = runRetrieval({
    question, band:'6-9', locale:'en', asOf:'2026-12-09', willing:true, safetyHold:false, intent:'explain',
  }, { version:projected.version, offerings:projected.offerings, resources:[] })
  assert.equal(result.kind, 'gap')
  assert.deepEqual(result.candidates, [])
})
