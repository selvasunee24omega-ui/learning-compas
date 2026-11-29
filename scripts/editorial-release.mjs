import { createHash, verify } from 'node:crypto'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { stage, release } from '../.inquiry-test/content.js'
import { stageToolkit, adaptToolkitRelease } from '../.inquiry-test/toolkit-release.js'

import { adaptExpressionRelease } from '../.inquiry-test/expression-release.js'

const hash = value => createHash('sha256').update(value).digest('hex')

export function verifiedCandidate(snapshotBytes, reviewBytes, keyBytes, signature, trustedDigest) {
  if (!trustedDigest || hash(keyBytes) !== trustedDigest) throw Error('Reviewer key not authorized by trusted configuration')
  if (!verify(null, reviewBytes, keyBytes, signature)) throw Error('Invalid reviewer signature')
  const raw = JSON.parse(snapshotBytes)
  const review = JSON.parse(reviewBytes)
  if (review.snapshotSha256 !== hash(snapshotBytes) || !review.reviewer?.trim() || !review.rationale?.trim()
      || !Array.isArray(review.approvedIds) || new Set(review.approvedIds).size !== review.approvedIds.length) {
    throw Error('Review not bound to snapshot')
  }
  const candidate = raw?.kind === 'expression-v1'
    ? { expressions: adaptExpressionRelease(raw.records,review.approvedIds,review.resourceEvidence), offerings:[] }
    : raw?.pack
    ? adaptToolkitRelease(stageToolkit(raw),review.approvedIds,review.resourceEvidence)
    : projectContent(stage(raw),review.approvedIds)
  const body = JSON.stringify({candidate, review, signature:signature.toString('base64'), reviewerKeySha256:trustedDigest}, null, 2)
  return { candidate, body, digest:hash(body) }
}

function projectContent(snapshot,approvedIds) {
  const ids = new Set(approvedIds)
  for (const row of [...snapshot.concepts, ...snapshot.offerings]) {
    if (row.status !== 'withdrawn') row.status = ids.delete(row.id) ? 'approved' : 'draft'
  }
  if (ids.size) throw Error('Unknown or withdrawn approval IDs')
  for (const edge of snapshot.edges) if (edge.status !== 'withdrawn') edge.status = 'draft'
  const candidate = release(snapshot)
  if (!candidate.offerings.length) throw Error('No approved offerings')
  return candidate
}

// Verify an explicitly selected previous candidate before using it for rollback.
// The operator supplies the current withdrawal list independently of the old review.
export function verifyRollback(expectedDigest, artifact, inputs, withdrawnIds) {
  const verified = verifiedCandidate(...inputs)
  if (verified.digest !== expectedDigest || verified.body !== artifact) throw Error('Candidate does not match verified review')
  const { concepts = [], offerings, edges = [], resources = [], expressions = [] } = verified.candidate
  if ([...concepts,...offerings,...edges,...resources,...expressions].some(row => withdrawnIds.has(row.id))
      || offerings.some(row => withdrawnIds.has(row.conceptId))) throw Error('Candidate includes withdrawn content')
  return verified.candidate
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [snapshot, review, output, publicKey, signature] = process.argv.slice(2)
  if (!snapshot || !review || !output || !publicKey || !signature) {
    throw Error('Usage: snapshot review output-directory public-key signature')
  }
  const result = verifiedCandidate(readFileSync(snapshot), readFileSync(review), readFileSync(publicKey),
    readFileSync(signature), process.env.COMPASS_TRUSTED_REVIEWER_KEY_SHA256)
  mkdirSync(output, {recursive:true})
  writeFileSync(join(output, result.digest + '.json'), result.body, {flag:'wx'})
  console.log(result.digest)
}
