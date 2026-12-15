// Draft links from the Explore tree to Knowledge Atlas concepts (founder preview only).
// Sources: content/staging/llc88-navigation.json (the tree), content/generated/concept-base.json (concepts), and
// the LLC-88 "First source-ID navigation crosswalk" table in the Notion Master Knowledge Atlas (transcribed below).
// Every link is a candidate: basis is recorded, nothing here is reviewed or released to families.
import { readFileSync, writeFileSync } from 'node:fs'

const nav = JSON.parse(readFileSync(new URL('../content/staging/llc88-navigation.json', import.meta.url), 'utf8'))
const base = JSON.parse(readFileSync(new URL('../content/generated/concept-base.json', import.meta.url), 'utf8'))
const concepts = Array.isArray(base.records) ? base.records : Object.values(base.records)
const byId = new Map(concepts.map(c => [c.conceptId, c]))
const words = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean)
const has = (c, kw) => { const t = ' ' + [c.label, ...(c.aliases ?? [])].join(' ').toLowerCase() + ' '; return kw.some(k => t.includes(k)) }
const pick = (prefix, labels) => concepts.filter(c => c.conceptId.startsWith(prefix) && (!labels || labels.includes(c.label))).map(c => c.conceptId)
const kw = (prefix, keys) => concepts.filter(c => c.conceptId.startsWith(prefix) && has(c, keys)).map(c => c.conceptId)

// Knowledge Domains: subheading → concepts, by registry strand and label (strand groups named in the LLC-88 crosswalk).
const L = 'science:SCI-LS', E = 'science:SCI-EC', MT = 'science:SCI-MT', EN = 'science:SCI-EN', WE = 'science:SCI-WE', ES = 'science:SCI-ES', HB = 'science:SCI-HB'
const domains = {
  'domains:01:01': pick(L, ['Living and nonliving', 'Organism needs', 'Cells', 'Tissues and organs', 'Cellular respiration', 'Transport systems']),
  'domains:01:02': pick(L, ['Plant structure', 'Germination', 'Photosynthesis']),
  'domains:01:03': pick(L, ['Classification', 'Adaptation', 'Reproduction']),
  'domains:01:04': [...pick(L, ['Microorganisms']), ...pick(E, ['Decomposition'])],
  'domains:01:05': [...pick(E, ['Decomposition']), ...pick(L, ['Microorganisms'])],
  'domains:01:06': pick(L, ['Heredity', 'Variation']),
  'domains:01:07': [...pick(L, ['Evolution', 'Adaptation', 'Variation']), ...pick(ES, ['Fossils', 'Geological time'])],
  'domains:01:08': pick(E),
  'domains:02:01': pick(MT, ['Material properties', 'States of matter', 'Particle model', 'Mixtures', 'Separation', 'Solutions', 'Solubility', 'Physical change']),
  'domains:02:02': pick(MT, ['Chemical change', 'Atoms', 'Elements', 'Compounds', 'Periodicity', 'Bonding', 'Reactions', 'Conservation of mass', 'Acids and bases', 'Reaction rates', 'Equilibrium', 'Organic chemistry']),
  'domains:02:03': pick('science:SCI-FM'),
  'domains:02:04': pick(EN, ['Energy transfer', 'Work', 'Power', 'Kinetic energy', 'Potential energy', 'Conservation of energy', 'Efficiency']),
  'domains:02:05': pick(EN, ['Temperature', 'Heat transfer', 'Phase changes', 'Thermodynamics']),
  'domains:02:06': pick(WE, ['Vibration', 'Sound', 'Pitch', 'Wave properties']),
  'domains:02:07': pick(WE, ['Charge', 'Current', 'Voltage', 'Resistance', 'Circuits', 'Magnetism', 'Induction', 'Electromagnetic spectrum']),
  'domains:02:08': pick(WE, ['Light', 'Reflection', 'Refraction', 'Lenses']),
  'domains:02:09': pick(ES, ['Soil', 'Rocks', 'Minerals', 'Rock cycle', 'Water cycle', 'Weather', 'Climate', 'Atmosphere', 'Plate tectonics', 'Geological time', 'Fossils']),
  'domains:02:10': pick(ES, ['Day and night', 'Seasons', 'Moon phases', 'Solar system', 'Stars', 'Galaxies', 'Cosmology']),
  'domains:02:11': pick('science:SCI-SI'),
  'domains:03:01': pick('math:N'),
  'domains:03:02': pick('math:A'),
  'domains:03:03': pick('math:G'),
  'domains:03:04': pick('math:M'),
  'domains:03:05': concepts.filter(c => c.conceptId.startsWith('math:D') && !has(c, ['probab', 'chance', 'likel', 'outcome', 'event', 'random', 'expected'])).map(c => c.conceptId),
  'domains:03:06': kw('math:D', ['probab', 'chance', 'likel', 'outcome', 'event', 'random', 'expected']),
  'domains:03:07': pick('math:R'),
  'domains:03:08': concepts.filter(c => c.conceptId.startsWith('math:L') && !has(c, ['proof', 'deductive', 'counterexample', 'conjecture', 'contrapositive', 'theorem'])).map(c => c.conceptId),
  'domains:03:09': kw('math:L', ['proof', 'deductive', 'counterexample', 'conjecture', 'contrapositive', 'theorem']),
  'domains:03:10': pick('math:X'),
  'domains:04:01': kw('language:', ['oral', 'listening', 'speaking', 'conversation', 'talk', 'phonolog']),
  'domains:04:02': kw('language:', ['literacy', 'letter', 'decod', 'reading', 'spelling', 'print', 'fluency', 'phonic']),
  'domains:04:03': kw('language:', ['grammar', 'sentence', 'syntax', 'morpholog', 'punctuation']),
  'domains:04:04': kw('language:', ['vocabulary', 'word']),
  'domains:04:05': kw('language:', ['writ', 'composition', 'handwriting', 'editing']),
  'domains:04:06': kw('language:', ['poetry', 'poem', 'rhyme', 'verse', 'prosody']),
  'domains:04:07': kw('language:', ['literature', 'narrative', 'story', 'comprehension', 'genre', 'author']),
  'domains:04:08': kw('language:', ['rhetoric', 'persuas', 'argument', 'debate']),
  'domains:04:09': kw('language:', ['media', 'digital', 'advertis']),
  'domains:05:01': kw('history:', ['origin', 'evolution', 'prehistor', 'early human']),
  'domains:05:02': kw('history:', ['material remains', 'archaeolog', 'artefact', 'artifact', 'source', 'evidence']),
  'domains:05:03': kw('history:', ['india', 'indus', 'vedic', 'mughal', 'colonial', 'independence']),
  'domains:05:04': kw('history:', ['chronology', 'duration', 'continuity', 'change', 'period', 'world']),
  'domains:05:05': kw('history:', ['civiliz', 'civilis', 'settlement', 'empire', 'city']),
  'domains:05:06': kw('history:', ['place', 'space', 'location', 'direction', 'map', 'cartograph', 'landform', 'livelihood geography', 'transport', 'environmental', 'river', 'climate', 'region']),
  'domains:05:07': kw('history:', ['culture', 'cultural', 'material culture', 'kinship', 'communit']),
  'domains:05:08': kw('history:', ['heritage', 'tradition', 'religio', 'festival', 'ritual', 'belief']),
  'domains:06:01': pick('art:'),
  'domains:06:02': concepts.filter(c => c.conceptId.startsWith('music:') && !has(c, ['compos', 'improvis'])).map(c => c.conceptId),
  'domains:06:03': kw('music:', ['compos', 'improvis']),
  'domains:06:04': pick('movement:'),
  'domains:06:05': pick('theatre:'),
  'domains:06:06': pick('craft:'),
  'domains:06:07': kw('art:', ['design', 'pattern', 'composition', 'layout']),
  'domains:06:08': kw('art:', ['aesthetic', 'beauty', 'interpret', 'response', 'judgement', 'judgment']),
  'domains:06:09': kw('art:', ['history', 'tradition', 'period', 'movement', 'artist']),
  'domains:07:01': kw('making:', ['composite', 'conductiv', 'density', 'elastic', 'hardness', 'strength', 'rust', 'corrosion', 'stiff', 'grain', 'material']),
  'domains:07:02': kw('making:', ['tool', 'fastener', 'glue', 'joint', 'saw', 'drill', 'measure']),
  'domains:07:03': kw('making:', ['arch', 'beam', 'bending', 'buckling', 'cantilever', 'column', 'pillar', 'compression', 'foundation', 'tension', 'triangle', 'structure', 'bridge', 'load']),
  'domains:07:04': kw('making:', ['cam', 'gear', 'lever', 'linkage', 'pulley', 'ramp', 'screw', 'wheel', 'axle', 'mechanism', 'crank', 'spring']),
  'domains:07:05': kw('making:', ['circuit', 'electric', 'battery', 'switch', 'led', 'motor', 'sensor']),
  'domains:07:06': kw('making:', ['comput', 'algorithm', 'data', 'program']),
  'domains:07:07': kw('making:', ['code', 'coding', 'program', 'debug', 'loop', 'sequence']),
  'domains:07:08': kw('making:', ['robot']),
  'domains:07:10': kw('making:', ['design', 'invent', 'iteration', 'prototype', 'test']),
  'domains:08:01': pick(HB, ['Senses', 'Nervous system', 'Movement']),
  'domains:08:02': pick(HB, ['Digestion', 'Breathing', 'Circulation', 'Immunity', 'Homeostasis']),
  'domains:08:03': pick(HB, ['Nutrition']),
  'domains:08:04': pick(HB, ['Movement']),
  'domains:08:08': pick(HB, ['Growth', 'Reproduction']),
  'domains:09:01': kw('relationships:', ['belong']), 'domains:09:02': kw('relationships:', ['feeling', 'emotion']),
  'domains:09:03': kw('relationships:', ['need']), 'domains:09:04': kw('relationships:', ['empath', 'perspective']),
  'domains:09:05': kw('relationships:', ['listen']), 'domains:09:06': kw('relationships:', ['boundar']),
  'domains:09:07': kw('relationships:', ['consent']), 'domains:09:08': kw('relationships:', ['cooperat', 'collaborat']),
  'domains:09:09': kw('relationships:', ['conflict', 'fairness']), 'domains:09:10': kw('relationships:', ['repair']),
  'domains:10:01': kw('practical-life:', ['self-care', 'self care', 'dressing', 'hygiene']),
  'domains:10:02': kw('practical-life:', ['household', 'home', 'cleaning', 'stewardship']),
  'domains:10:03': kw('practical-life:', ['food', 'recipe', 'cook']),
  'domains:10:04': kw('practical-life:', ['garden', 'plant']),
  'domains:10:05': kw('practical-life:', ['plan']),
  'domains:10:06': kw('practical-life:', ['money', 'consumer']),
  'domains:10:07': kw('practical-life:', ['budget']), 'domains:10:08': kw('practical-life:', ['saving', 'save']),
  'domains:10:09': kw('practical-life:', ['bank']), 'domains:10:10': kw('practical-life:', ['enterprise', 'business']),
  'domains:11:01': kw('society:', ['social roles', 'social norms', 'socialization', 'communit', 'social influence']),
  'domains:11:02': kw('society:', ['citizen', 'political participation', 'public services']),
  'domains:11:03': kw('society:', ['governance', 'government', 'authority', 'power']),
  'domains:11:04': kw('society:', ['law', 'justice', 'rule']),
  'domains:11:05': kw('society:', ['money', 'opportunity cost', 'scarcity', 'resource allocation', 'trade', 'market']),
  'domains:11:06': kw('society:', ['human rights', 'rights']),
  'domains:11:07': kw('society:', ['moral', 'ethic', 'fairness', 'testimo']),
  'domains:11:08': kw('society:', ['sustainab', 'environment']),
  'domains:11:09': kw('society:', ['service', 'volunteer']),
  'domains:12:01': kw('self-inquiry:', ['sensory', 'noticing']), 'domains:12:02': kw('self-inquiry:', ['attention']),
  'domains:12:03': kw('self-inquiry:', ['emotion']), 'domains:12:04': kw('self-inquiry:', ['metacogn', 'reflection']),
  'domains:12:05': kw('society:', ['perception', 'memory', 'learning', 'motivation', 'human development', 'emotion', 'attention']),
  'domains:12:06': kw('self-inquiry:', ['habit', 'routine']), 'domains:12:07': kw('self-inquiry:', ['value']),
  'domains:12:08': kw('self-inquiry:', ['identity']), 'domains:12:09': kw('self-inquiry:', ['philosoph', 'wonder']),
  'domains:12:10': kw('self-inquiry:', ['purpose', 'stillness']),
}

// Other doorways: branch → candidate endpoints, transcribed from the Notion LLC-88 source-ID crosswalk.
const crosswalk = {
  'In the Kitchen': 'SCI-MT-004/008/009; SCI-LS-016; SCI-HB-011; M22/M24; R05/R08',
  'Around Our Home': 'SCI-WE-004/013; SCI-FM-013; SCI-MT-001; SCI-EN-008; M28',
  'Garden & Outdoors': 'SCI-LS-005/006/007; SCI-ES-001/002; SCI-EC-001/004/009',
  'Looking at the Sky': 'SCI-ES-006/012/013/014/015/016; SCI-WE-004',
  'Our Neighbourhood': 'SCI-EC-009/012; G05/G14; M11',
  'Markets & Shopping': 'M33/34/35; M24; N26/N28; R24',
  'On the Move': 'SCI-FM-002/005/007; M27/36/37; G01',
  'Festivals & Traditions': 'G18/19/24; A04; M29; SCI-WE-002',
  'Body & Routines': 'SCI-HB-001/002/003/004/008/011; M28',
  'Sounds & Stories': 'SCI-WE-001/002/003; A04',
  'Caring for Our World': 'SCI-EC-007/008/012; SCI-ES-005; SCI-EN-010',
  'Animals & Dinosaurs': 'SCI-LS-013/014/015; SCI-ES-011; SCI-EC-001/004',
  'Space & the Universe': 'SCI-ES-014/015/016/017/018; SCI-FM-006',
  'Music & Instruments': 'SCI-WE-001/002/003; A04',
  'Vehicles & Machines': 'SCI-FM-002/005/007/013; SCI-EN-001/010',
  'Art & Design': 'G05/18/19/24; SCI-MT-001',
  'Cooking & Food': 'SCI-MT-004/008/009; SCI-LS-016; M22/24; R05/08',
  'Buildings & Architecture': 'G14/15/16; M11/14/19; SCI-FM-008',
  'Movement & Sport': 'SCI-HB-002; SCI-FM-002/005/008; M27',
  'Nature & Plants': 'SCI-LS-005/006/007; SCI-EC-004/009; SCI-ES-001/002',
  'Puzzles & Games': 'A04/06; L02/05/11; G04',
  'Making & Inventing': 'SCI-MT-001; SCI-FM-013; SCI-WE-013; X01/04/24',
  'Observe & Discover': 'SCI-SI-001/002; D06',
  'Experiment & Investigate': 'SCI-SI-003/005/007/008/015',
  'Make & Build': 'SCI-MT-001; G14/16; SCI-FM-013',
  'Grow & Nurture': 'SCI-LS-002/005/006; SCI-EC-001',
  'Cook & Prepare': 'SCI-MT-004/008/009; SCI-LS-016; M22/24',
  'Create & Express': 'A04; G18',
  'Visit & Discover': 'SCI-SI-001/004',
  'Meet & Listen': 'SCI-HB-001; SCI-WE-002',
  'Participate & Serve': 'SCI-EC-012',
  'Design & Invent': 'X01/04/24/26; SCI-SI-014/018',
  'Enterprise': 'M33/34/35; R12',
  // Branches whose labels changed after the crosswalk was written: mapped to the nearest crosswalk row, plus the
  // domain registries the crosswalk says they need ("language/music endpoints pending" and similar).
  'Our Body & Daily Routines': 'SCI-HB-001/002/003/004/008/011; M28',
  'People & Relationships': 'relationships:*',
  'Sounds, Words & Stories': 'SCI-WE-001/002/003; A04; language:*',
  'Art, Craft & Design': 'G05/18/19/24; SCI-MT-001; art:*; craft:*',
  'Cooking & Baking': 'SCI-MT-004/008/009; SCI-LS-016; M22/24; R05/08',
  'Buildings & Structures': 'G14/15/16; M11/14/19; SCI-FM-008; making:*',
  'Stories, Myths & Legends': 'language:*',
  'Sports, Dance & Movement': 'SCI-HB-002; SCI-FM-002/005/008; M27; movement:*',
  'Nature & Gardening': 'SCI-LS-005/006/007; SCI-EC-004/009; SCI-ES-001/002',
  'Puzzles & Mysteries': 'A04/06; L02/05/11; G04',
  'Places, People & Civilizations': 'history:*',
  'Collecting & Discovering': 'SCI-SI-001/002; SCI-LS-015; SCI-ES-002/003/011',
  'Read & Reflect': 'language:*; self-inquiry:*',
  'Visit & Explore': 'SCI-SI-001/004; history:*',
  'Meet & Learn from People': 'SCI-HB-001; SCI-WE-002; relationships:*',
  'Enterprise & Initiative': 'M33/34/35; R12; practical-life:*',
  'Listen & Be Present': 'self-inquiry:*; SCI-WE-002',
  'Play & Move': 'movement:*; SCI-FM-002/005',
}
const expand = spec => spec.split(';').flatMap(part => {
  if (part.trim().endsWith(':*')) return concepts.filter(c => c.conceptId.startsWith(part.trim().slice(0, -1))).map(c => c.conceptId)
  const [head, ...rest] = part.trim().split('/')
  const m = head.match(/^(SCI-[A-Z]{2}-|[A-Z])(\d+)$/)
  if (!m) return []
  return [m[2], ...rest].map(n => (m[1].startsWith('SCI') ? 'science:' + m[1] : 'math:' + m[1]) + n.padStart(m[1].startsWith('SCI') ? 3 : 2, '0'))
}).filter(id => byId.has(id))
const norm = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, ' ').trim()

const links = {}, unmatchedBranches = []
const leafMatch = (label, pool) => {
  const ws = words(label).filter(w => w.length >= 4).map(w => w.replace(/s$/, ''))
  if (!ws.length) return []
  const hit = c => { const t = words([c.label, ...(c.aliases ?? [])].join(' ')).map(w => w.replace(/s$/, '')); return ws.some(w => t.includes(w)) }
  return pool.filter(c => hit(c)).map(c => c.conceptId)
}
const scienceAndMath = concepts.filter(c => /^(science|math):/.test(c.conceptId))
function visit(node, branchIds, doorway) {
  if (doorway === 'domains') {
    if (domains[node.id]) links[node.id] = { conceptIds: [...new Set(domains[node.id])], basis: 'registry strand and label' }
  } else if (branchIds) {
    const ids = [...new Set([...leafMatch(node.label, branchIds.map(id => byId.get(id))), ...leafMatch(node.label, concepts)])].slice(0, 8)
    if (ids.length) links[node.id] = { conceptIds: ids, basis: 'label match within the Notion crosswalk branch, then the science and maths registries' }
  }
  for (const child of node.children ?? []) {
    let ids = branchIds
    if (!branchIds && doorway !== 'domains') {
      const key = Object.keys(crosswalk).find(k => norm(k) === norm(child.label))
      ids = key ? expand(crosswalk[key]) : undefined
      if (ids?.length) links[child.id] = { conceptIds: ids, basis: 'Notion LLC-88 source-ID navigation crosswalk (candidate)' }
      else { unmatchedBranches.push(child.label); ids = [] }
    }
    visit(child, ids, doorway)
  }
}
for (const door of nav.doorways) visit(door, undefined, door.id)
const total = Object.keys(links).length
writeFileSync(new URL('../content/generated/explore-atlas.json', import.meta.url), JSON.stringify({
  version: 1, status: 'draft', note: 'Candidate links only. Founder preview; never shown to families until reviewed.', links, unmatchedBranches,
}, null, 0) + '\n')
console.log('explore atlas:', total, 'nodes linked; branches without a crosswalk row:', unmatchedBranches.length, unmatchedBranches.join(', '))
