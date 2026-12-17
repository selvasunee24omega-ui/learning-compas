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

// Subheadings with no dedicated Atlas concept (16 Dec 2026 audit): linked to the nearest existing concepts by Claude,
// shown with the same draft label. The basis says so; a dedicated concept stays an Atlas gap for the founder.
const related = {
  'domains:01:09': [...pick(L, ['Microorganisms', 'Heredity', 'Variation'])],
  'domains:02:12': [...pick(WE, ['Electromagnetic spectrum', 'Light']), ...pick(MT, ['Atoms', 'Particle model'])],
  'domains:05:01': pick('history:', ['Human dispersal', 'Subsistence systems', 'Domestication', 'Archaeological context', 'Material remains']).concat(pick(L, ['Evolution'])),
  'domains:05:03': pick('history:', ['Material remains', 'Settlement development', 'Urban development', 'Historical chronology', 'Tangible heritage', 'Intangible heritage', 'Oral history']),
  'domains:07:06': [...pick('science:SCI-SI', ['Data representation', 'Classification']), ...pick('making:', ['Controllers in machines', 'Sensors', 'Feedback control'])],
  'domains:07:07': [...pick('making:', ['Controllers in machines', 'Feedback control']), ...kw('math:', ['sequence', 'algorithm', 'pattern'])].slice(0, 8),
  'domains:07:08': pick('making:', ['Sensors', 'Actuators and motors', 'Controllers in machines', 'Feedback control', 'Batteries and storage']),
  'domains:07:09': [...pick('making:', ['Sensors', 'Controllers in machines', 'Feedback control']), ...pick('science:SCI-SI', ['Data representation', 'Evidence', 'Predictions'])],
  'domains:08:05': [...pick(HB, ['Homeostasis', 'Growth', 'Nervous system']), ...pick('practical-life:', ['Self care'])],
  'domains:08:06': [...pick(HB, ['Immunity']), ...pick(L, ['Microorganisms']), ...pick('practical-life:', ['Self care'])],
  'domains:08:07': [...pick(HB, ['Nutrition', 'Immunity']), ...pick('science:SCI-SI', ['Evidence', 'Questions'])],
  'domains:08:09': [...pick(HB, ['Circulation', 'Breathing']), ...pick('relationships:', ['Help seeking']), ...pick('practical-life:', ['Self care'])],
  'domains:10:04': [...pick(L, ['Organism needs', 'Germination', 'Plant structure', 'Photosynthesis']), ...pick(ES, ['Soil', 'Water cycle']), ...pick(E, ['Decomposition'])],
  'domains:11:08': [...pick(E, ['Conservation and human impacts']), ...pick('history:', ['Geographical sustainability', 'Resource geography']), ...pick('practical-life:', ['Resource stewardship'])],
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


// Leaf headings in the other doorways that no label match reaches (16 Dec 2026 audit): heading → exact concept labels,
// chosen by Claude from the Atlas registries (draft). Instruments link to how sound is made and to their tradition.
const byLabel = new Map(); for (const c of concepts) { const k = c.label.toLowerCase(); if (!byLabel.has(k)) byLabel.set(k, []); byLabel.get(k).push(c.conceptId) }
const L2 = (...labels) => labels.flatMap(l => byLabel.get(l.toLowerCase()) ?? [])
const wind = L2('sound source', 'vibration', 'instrument materials', 'pitch'), strings = L2('vibration', 'frequency', 'instrument materials', 'high and low'), drums = L2('vibration', 'tala gestures', 'internal pulse', 'instrument materials'), keys = L2('scales', 'chords', 'simultaneous pitches', 'instrument materials')
const synonyms = {
  'ingredients': L2('Food preparation', 'Mixtures', 'Material properties'), 'taste and aroma': L2('Senses'), 'tastes and smells': L2('Senses'),
  'preservation': L2('Microorganisms', 'Chemical change', 'Resource stewardship'), 'responsibility': L2('Household participation', 'Resource stewardship'),
  'air': L2('Atmosphere', 'Pressure', 'Breathing'), 'buildings': L2('Arches', 'Beams in structures', 'Foundations', 'Columns and pillars'), 'fabrics': L2('warp and weft', 'plain weave', 'Material properties'),
  'cleaning': L2('Microorganisms', 'Self care', 'Household participation'), 'furniture': L2('Material strength', 'Wood grain', 'Fasteners'),
  'insects': L2('Classification', 'Adaptation', 'Biodiversity'), 'small animals': L2('Habitats', 'Classification', 'Organism needs'), 'animals': L2('Classification', 'Adaptation', 'Habitats'),
  'animal behaviour': L2('Adaptation', 'Habitats', 'Communities'), 'sun': L2('Solar system', 'Day and night', 'Light', 'Stars'), 'planets': L2('Solar system', 'Gravity'),
  'universe': L2('Galaxies', 'Cosmology', 'Stars'), 'black holes': L2('Gravity', 'Stars', 'Cosmology'), 'eclipses': L2('Moon phases', 'Solar system', 'Light'),
  'telescopes': L2('Lenses', 'Light', 'Stars'), 'origin of the universe': L2('Cosmology', 'Galaxies'), 'thunder and lightning': L2('Charge', 'Weather', 'Sound'),
  'roads': L2('Transport networks', 'Friction'), 'sanitation': L2('Microorganisms', 'Public services', 'Water management geography'), 'schools': L2('Public services', 'Social roles'),
  'healthcare': L2('Public services', 'Immunity', 'Help seeking'), 'workers': L2('Social roles', 'Livelihood geography'), 'packaging': L2('Material properties', 'Resource stewardship'),
  'consumption': L2('Consumer awareness', 'Scarcity'), 'production': L2('Livelihood geography', 'Resource allocation'), 'vehicles': L2('Wheel and axle', 'Speed', 'Friction'),
  'routes': L2('Map representation', 'Direction and orientation', 'Transport networks'), 'landscapes': L2('Landform geography', 'Rocks'), 'environment': L2('Environmental interaction', 'Conservation and human impacts'),
  'journeys': L2('Direction and orientation', 'Relative location', 'Transport networks'), 'stories': L2('Narrative structure and retelling', 'Oral expression'), 'celebrations': L2('Intangible heritage', 'Culture'),
  'clothing': L2('warp and weft', 'Material culture'), 'rituals': L2('Intangible heritage', 'Comparative religious traditions'), 'beliefs': L2('Comparative religious traditions', 'Values'),
  'sleep': L2('Homeostasis', 'Growth', 'Self care'), 'hygiene': L2('Microorganisms', 'Immunity', 'Self care'), 'rest': L2('Homeostasis', 'Inner stillness'),
  'friendship': L2('Belonging', 'Cooperation'), 'disagreements': L2('Conflict and voluntary repair', 'Perspective taking'), 'helping': L2('Help seeking', 'Cooperation'), 'differences': L2('Perspective taking', 'Cultural diversity', 'Variation'),
  'music': L2('focused listening', 'internal pulse', 'melodic contour'), 'imagination': L2('Written composition', 'melodic invention', 'collaborative invention'),
  'syllables': L2('Phonological awareness'), 'alliteration': L2('Phonological awareness', 'Poetry and figurative language'), 'onomatopoeia': L2('Poetry and figurative language', 'sound identification'),
  'becoming a poet': L2('Poetry and figurative language', 'Written composition'), 'creating stories': L2('Written composition', 'Narrative structure and retelling'),
  'resonance': L2('vibration', 'harmonic spectrum', 'Sound'), 'timbre': L2('harmonic spectrum', 'instrument materials', 'sound identification'), 'acoustics': L2('Sound', 'Reflection', 'Wave properties'),
  'hearing': L2('Senses', 'Sound', 'focused listening'), 'melody': L2('melodic contour', 'phrase', 'motif'), 'harmony': L2('chords', 'consonance and dissonance', 'simultaneous pitches'),
  'vocal mechanism': L2('Breathing', 'vibration', 'Sound'), 'speech and singing': L2('Prosody and oral performance', 'intonation', 'Oral expression'), 'lyrics': L2('Poetry and figurative language', 'phrase'),
  'bansuri': [...wind, ...L2('Hindustani')], 'nadaswaram': [...wind, ...L2('Carnatic')], 'flute': wind, 'shehnai': [...wind, ...L2('Hindustani')], 'clarinet': wind,
  'veena': [...strings, ...L2('Carnatic')], 'sitar': [...strings, ...L2('Hindustani')], 'violin': strings, 'guitar': strings, 'harp': strings, 'sarangi': [...strings, ...L2('Hindustani')],
  'mridangam': [...drums, ...L2('Carnatic')], 'tabla': [...drums, ...L2('Hindustani')], 'ghatam': [...drums, ...L2('Carnatic')], 'cajon': drums, 'drums': drums,
  'piano': keys, 'harmonium': [...keys, ...L2('drone versus chordal accompaniment')], 'keyboard': keys, 'organ': keys,
  'jazz and blues': L2('responsive improvisation', 'call and response', 'global traditions'), 'african': L2('call and response', 'polyrhythm', 'global traditions'), 'latin american': L2('syncopation', 'global traditions'),
  'popular': L2('sections', 'repetition and contrast'), 'devotional': L2('Carnatic', 'Hindustani', 'oral transmission'), 'film': L2('musical storytelling', 'sound design'),
  'songwriting': L2('melodic invention', 'phrase', 'Poetry and figurative language'), 'orchestration': L2('arrangement', 'musical roles'), 'craftsmanship': L2('instrument materials', 'Material properties'),
  'tuning': L2('frequency', 'intonation', 'octaves'), 'microphones': L2('Sound', 'Sensors'), 'speakers': L2('vibration', 'Magnetism'), 'recording': L2('Sound', 'Data representation'),
  'electronic music': L2('Circuits', 'sound source'), 'birdwatching': L2('Observation', 'Classification', 'Biodiversity'), 'sky watching': L2('Observation', 'Moon phases', 'Stars'),
  'measure': L2('Measurement'), 'compare': L2('Direct comparison', 'Comparing', 'Attribute comparison', 'Fair testing'), 'classify': L2('Classification'), 'clay': L2('pinch forming', 'coil forming', 'slab forming'), 'gardening': L2('Germination', 'Organism needs', 'Soil'),
  'composting': L2('Decomposition', 'Microorganisms', 'Nutrient cycles'), 'baking': L2('Chemical change', 'Food preparation', 'Heat transfer'), 'photography': L2('Light', 'Lenses', 'cropping and framing'),
  'drama': L2('character', 'dramatic improvisation'), 'notebooking': L2('Observation', 'Written composition'), 'creative writing': L2('Written composition', 'Poetry and figurative language'),
  'narration': L2('Narrative structure and retelling', 'Oral expression'), 'discussion': L2('Conversation conventions', 'Argument and rhetoric'), 'interviews': L2('Oral history', 'Conversation conventions'),
  'elders': L2('Oral history', 'Cultural transmission'), 'farms': L2('Subsistence systems', 'Domestication', 'Organism needs'), 'galleries': L2('audience interpretation', 'observational interpretation'),
  'natural landscapes': L2('Landform geography', 'Habitats'), 'artisans': L2('craft labour', 'Material culture'), 'musicians': L2('musical roles', 'oral transmission'), 'scientists': L2('Questions', 'Evidence', 'Scientific ethics'),
  'prototype': L2('design iteration', 'Models'), 'revise': L2('Revision', 'design iteration'), 'improving': L2('design iteration', 'Revision'), 'ecology': L2('Ecosystems', 'Food webs'),
  'ecological responsibility': L2('Conservation and human impacts', 'Resource stewardship'), 'handmade products': L2('craft labour', 'Entrepreneurship'), 'responsible enterprise': L2('Entrepreneurship', 'Consumer awareness'),
  'music appreciation': L2('focused listening', 'musical context'), 'imaginative play': L2('dramatic improvisation', 'character'), 'cooperative games': L2('Cooperation', 'Fairness'),
  'technology': L2('Circuits', 'Sensors'), 'indigenous': L2('oral transmission', 'Tamil folk traditions', 'global traditions'), 'engineering': L2('Beams in structures', 'Gears', 'design iteration'),
  'software': L2('Controllers in machines', 'Data representation'), 'accessibility': L2('Perspective taking', 'Help seeking'), 'ancient knowledge': L2('oral transmission', 'Historical chronology', 'Intangible heritage'),
  'biographies': L2('Historical perspective', 'Oral history'), 'discoveries': L2('Evidence', 'Historical significance'), 'professions': L2('Social roles', 'Livelihood geography'),
  'copyright': L2('Research ethics and citation', 'Fairness'), 'royalties': L2('Fairness', 'Money choices'), 'enterprise': L2('Entrepreneurship', 'Money choices'),
  'beauty and aesthetics': L2('focused listening', 'unity and variety', 'contrast'), 'aesthetics': L2('unity and variety', 'emphasis and focal point', 'contrast'),
  'music and mind': L2('focused listening', 'Attention', 'Emotional awareness'), 'nature soundscapes': L2('sound identification', 'layered listening', 'Biodiversity'),
  'music and spirituality': L2('Inner stillness', 'silence', 'Carnatic'), 'music and wellbeing': L2('Emotional awareness', 'Inner stillness'), 'creativity and imagination': L2('melodic invention', 'responsive improvisation'),
  'music and society': L2('musical context', 'cultural context', 'Social roles'), 'road': L2('Wheel and axle', 'Friction', 'Transport networks'), 'rail': L2('Wheel and axle', 'Speed', 'Transport networks'),
  'aviation': L2('Forces', 'Pressure', 'Gravity'), 'aircraft': L2('Forces', 'Pressure', 'Gravity'), 'ships': L2('Buoyancy', 'Density'), 'robots': L2('Sensors', 'Actuators and motors', 'Controllers in machines'),
  'robotics': L2('Sensors', 'Actuators and motors', 'Controllers in machines'), 'engines': L2('Energy transfer', 'Heat transfer', 'Energy sources'), 'electric vehicles': L2('Batteries and storage', 'Actuators and motors', 'Circuits'),
  'cars': L2('Wheel and axle', 'Friction', 'Speed'), 'bicycles': L2('Gears', 'Wheel and axle', 'Balance', 'Friction'), 'mechanisms': L2('Gears', 'Levers', 'Linkages', 'Cams', 'Pulleys'),
  'origami': L2('fold sequence', 'fold symmetry', 'valley and mountain folds'), 'pottery': L2('pinch forming', 'coil forming', 'firing overview'), 'architecture': L2('Arches', 'Beams in structures', 'Triangles in frames', 'symmetry and asymmetry'),
  'towers': L2('Columns and pillars', 'Foundations', 'Triangles in frames'), 'measures': L2('Measurement'), 'businesses': L2('Entrepreneurship', 'Money choices'), 'cuisines': L2('Food preparation', 'Culture', 'Cultural diversity'),
  'folklore': L2('Oral history', 'Narrative structure and retelling', 'Intangible heritage'), 'epics': L2('Literary traditions and history', 'Myth and historical narrative'), 'fantasy': L2('Narrative structure and retelling', 'Literary form and technique'),
  'creation': L2('Myth and historical narrative', 'Comparative religious traditions'), 'publishing': L2('Editorial and publication practice'), 'fairy tales': L2('Narrative structure and retelling', 'Inference and prediction'),
  'world literature': L2('Literary traditions and history', 'Translation and interpretation'), 'ball games': L2('Forces', 'coordination', 'Gravity'), 'swimming': L2('Buoyancy', 'Breathing', 'coordination'),
  'equipment': L2('Material properties', 'Friction'), 'biomechanics': L2('Movement', 'Levers', 'balance'), 'choreography': L2('movement motif', 'group composition', 'sequence'),
  'visitors': L2('Habitats', 'Biodiversity'), 'forests': L2('Ecosystems', 'Habitats', 'Biodiversity'), 'gardens': L2('Germination', 'Organism needs', 'Soil'), 'oceans': L2('Ecosystems', 'Coastal geography', 'Water cycle'),
  'biomimicry': L2('Adaptation', 'design iteration'), 'logic': kw('math:L', ['']).slice(0, 6), 'codes': L2('Script–sound correspondence', 'repetition and pattern'), 'mysteries': L2('Inference and prediction', 'Evidence'),
  'riddles': L2('Inference and prediction', 'Lexical semantics'), 'inventors': L2('design iteration', 'Historical significance'), 'responsible innovation': L2('Scientific ethics', 'Conservation and human impacts'),
  'electronics': L2('Circuits', 'Current', 'Batteries and storage'), 'coding': L2('Controllers in machines', 'Feedback control'), 'prototyping': L2('design iteration', 'Models'),
  'countries': L2('Geographical region', 'Cultural diversity', 'Map representation'), 'ancient civilizations': L2('Settlement development', 'Urban development', 'Material remains'), 'explorers': L2('Direction and orientation', 'Map representation', 'Historical trade networks'),
  'shells': L2('Classification', 'Adaptation', 'Coastal geography'), 'stamps': L2('Classification', 'Historical significance', 'Geographical region'),
  'reference': L2('Informational text', 'Research and source attribution'), 'libraries': L2('Informational text', 'Research and source attribution'), 'local workplaces': L2('Social roles', 'Livelihood geography'),
  'science centres': L2('Observation', 'Models'), 'professionals': L2('Social roles'), 'imagine': L2('Predictions', 'collaborative invention'),
  'outdoor exploration': L2('Observation', 'Habitats'), 'nature': L2('Observation', 'Habitats', 'Biodiversity'), 'sky': L2('Day and night', 'Moon phases', 'Weather'),
}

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
    if (domains[node.id]?.length) links[node.id] = { conceptIds: [...new Set(domains[node.id])], basis: 'registry strand and label' }
    else if (related[node.id]?.length) links[node.id] = { conceptIds: [...new Set(related[node.id])], basis: 'no dedicated Atlas concept; nearest related concepts chosen by Claude (draft)' }
  } else if (branchIds) {
    const ids = [...new Set([...leafMatch(node.label, branchIds.map(id => byId.get(id))), ...leafMatch(node.label, concepts)])].slice(0, 8)
    if (ids.length) links[node.id] = { conceptIds: ids, basis: 'label match within the Notion crosswalk branch, then the science and maths registries' }
    else if (synonyms[node.label.toLowerCase()]?.length) links[node.id] = { conceptIds: [...new Set(synonyms[node.label.toLowerCase()])].slice(0, 8), basis: 'heading matched to related Atlas concepts by Claude (draft)' }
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
