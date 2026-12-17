// Concept mention resolution for parent inquiries (founder priority 1, 10 Dec 2026).
// Finds which known concept an inquiry is *about*, without relaxing into guesswork:
//  - terms match inside the inquiry, ignoring word order, plurals and filler words;
//  - the longest, most specific match wins;
//  - a single-word term modified by another noun abstains ("dragonfly egg" is not "egg");
//  - generic words alone ("water", "energy") never resolve a concept;
//  - a tie between different concepts is reported as ambiguous, never guessed.
// It returns IDs and matched vocabulary only; it never interprets the child or asserts facts.

export type ConceptTerms = { readonly conceptId: string; readonly label?: string; readonly terms: readonly string[]; readonly verbs?: readonly string[]
  /** Everyday-word candidates (founder review). They resolve the concept but are not its own vocabulary. */
  readonly aliases?: readonly string[] }
export type MentionMatch = { conceptId: string; label?: string; term: string; score: number }
export type Mention =
  | { kind: 'resolved'; match: MentionMatch; alternatives: MentionMatch[] }
  | { kind: 'ambiguous'; candidates: MentionMatch[] }
  | { kind: 'none' }

const filler = new Set(('a an the this that these those my our your his her their its some any of in on at to for from with by about into onto over under ' +
  'and or but so if than then as is are was were be been being do does did can could would should will shall may might must ' +
  'how why what when where which who whom whose i we you he she it they me us him them there here very more most much many ' +
  'make makes made get gets got have has had go goes went see saw seen not').split(' '))
// Descriptive words that may sit before a term without changing what it refers to.
const harmlessModifiers = new Set(('big small tiny little large huge old new young baby raw boiled broken cracked whole white brown black red green yellow blue ' +
  'strong weak hard soft dry wet hot cold warm cool dark bright light heavy long short tall round flat empty full first last same different ' +
  'one two three four five six seven eight nine ten many few every each other another own real live wild tame ' +
  // comparatives and superlatives describe; they do not form compound nouns ('a steeper ramp')
  'bigger smaller taller shorter longer steeper higher lower heavier lighter hotter colder warmer cooler faster slower deeper wider ' +
  'biggest smallest tallest longest highest heaviest hottest coldest fastest').split(' '))
// Words too general to identify a concept on their own.
const generic = new Set(('water energy light time system change matter area group pattern result data model feature condition environment position ' +
  'direction image test trial question reason claim evidence resource function average layer age base rate product input output work power control ' +
  'sample sense unit symbol type thing things part parts way ways people place shape size colour color food air heat ' +
  // Everyday words with several senses (R2.2-B7 word-sense finding): 'study' is a sketch in art, a verb elsewhere.
  'study process context reading reflection value contrast scale support ground site joint style experiment feedback ' +
  'intention possibility trade matrix edition solid structure transformation overlap variant registration record ' +
  'rest direction level response section beat pitch balance sequence transition layer cycle phrase theme interval ' +
  'expression gesture duration variation grouping accent crease hazard form forming observation contour mass ' +
  'reading revision development arrangement constraint flow stillness pathway formation tradition transmission ' +
  'workshop patron study site process value support ground ' +
  'set conflict tension border character prop motivation perspective delivery alternative collaboration pattern ' +
  'repair flexibility coil slab tab impression firing motif seam audience script blocking block').split(' '))

// Light, symmetric stemming: plurals, -ing, -ed, -ly and a final -e ("sharing", "share", "shared" -> "shar").
// Irregular plurals children use often; regular suffix rules would mangle them ('leaves' -> 'leav').
const irregular: Record<string, string> = { leaves: 'leaf', wolves: 'wolf', knives: 'knife', halves: 'half', shelves: 'shelf',
  calves: 'calf', loaves: 'loaf', children: 'child', mice: 'mouse', geese: 'goose', teeth: 'tooth', feet: 'foot' }
export function stem(w: string) {
  if (irregular[w]) w = irregular[w]
  let s = w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y'
    : w.length > 4 && /(?:ches|shes|sses|xes)$/.test(w) ? w.slice(0, -2)
    : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') ? w.slice(0, -1) : w
  if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3)
  else if (s.length > 4 && s.endsWith('ed')) s = s.slice(0, -2)
  else if (s.length > 4 && s.endsWith('ly')) s = s.slice(0, -2)
  if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1)
  return s
}
export function tokens(text: string): string[] {
  // "don't" -> "do not": a stray 't' would otherwise read as a noun before the next word.
  return text.normalize('NFKC').toLowerCase().replace(/n['’]t\b/g, ' not').replace(/['’](?:re|ve|ll|d|m)\b/g, '').replace(/['’]s\b/g, '').replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean)
}
const genericStems = new Set([...generic].map(w => stem(w)))
/** Content-word stems of a text (filler words removed). */
export const contentStems = (text: string) => content(text)
const content = (text: string) => tokens(text).filter(w => !filler.has(w)).map(stem)

// 'groups of', 'rows of': generic words, but followed by a number they name equal groups ('3 groups of 4').
const numberWord = /^(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$/
function countedPhrase(words: string[], term: string): boolean {
  const raw = tokens(term)
  if (raw.length < 2 || raw[raw.length - 1] !== 'of') return false
  for (let i = 0; i + raw.length < words.length; i++)
    if (raw.every((t, k) => stem(words[i + k]) === stem(t)) && numberWord.test(words[i + raw.length])) return true
  return false
}

function matchTerm(words: string[], stems: string[], term: string, verb = false): { score: number; text: string } | null {
  // An everyday phrase written as a question ('is that true?') matches only when it is the whole question, so
  // 'Is it true that dinosaurs had feathers?' stays with dinosaurs.
  if (term.endsWith('?')) {
    const asked = new Set(words.filter(w => !filler.has(w)).map(stem)), whole = new Set(content(term))
    return whole.size > 0 && asked.size === whole.size && [...whole].every(w => asked.has(w)) ? { score: 4, text: term } : null
  }
  if (countedPhrase(words, term)) return { score: 3, text: term }
  const parts = content(term)
  if (!parts.length) return null
  if (parts.length === 1) {
    const at = stems.indexOf(parts[0])
    if (at < 0 || genericStems.has(parts[0])) return null
    const prev = words[at - 1]
    if (parts[0] === 'mean' && !['the', 'a', 'arithmetic', 'find', 'calculate'].includes(prev)) return null
    // 'some children unkind' describes the children; it is not a compound noun.
    if (parts[0] === 'unkind') return { score: 2, text: term }
    // A preceding noun changes the referent ("dragonfly egg"); a determiner or description does not.
    // A verb's subject may precede it ('bees survive'); only nouns take the compound check.
    if (!verb && prev && !filler.has(prev) && !harmlessModifiers.has(prev) && !/^\d+$/.test(prev)) return null
    return { score: parts[0].length >= 5 ? 2 : 1.5, text: term }
  }
  // Multiword terms: every content word must appear, in any order ("plastic ... ocean").
  if (!parts.every(p => stems.includes(p))) return null
  if (parts.every(p => genericStems.has(p))) return null
  return { score: 2 + parts.length, text: term }
}

// 'Mean' has three senses a child uses: unkind ('why is he so mean?'), signify ('what does it mean?') and the
// average ('the mean'). The unkind sense is read as 'unkind'; the average needs its own cue (see matchTerm).
const unkindSenses = [
  /\b(so|being|be|very|really|too|always|sometimes) mean(?:er|est)?\b/g,
  /\b(is|are|was|were)((?:\s+(?!(?:the|a|this|that|its)\b)\w+){1,3})\s+mean\b/g,
  /\b((?:he|she|they|you|people|children|kids|friends?|brother|sister) (?:is|are|was|were)) mean\b/g,
]
function readSenses(inquiry: string): string {
  return unkindSenses.reduce((text, sense) => text.replace(sense, (_all, first: string, rest?: string | number) =>
    first + (typeof rest === 'string' ? rest : '') + ' unkind'), inquiry.toLowerCase())
}

/** `subject`: stems of what the question is about. A term found there counts for more than one found in
 * the rest of the question ("Do plants sleep at night?" is about plants, not night). */
export function resolveMention(inquiry: string, concepts: readonly ConceptTerms[], subject?: ReadonlySet<string>): Mention {
  const words = tokens(readSenses(inquiry)).filter(w => w !== 's')
  const stems = words.map(stem)
  const best = new Map<string, MentionMatch>()
  for (const c of concepts) {
    const found = [...[c.label ?? '', ...c.terms, ...(c.aliases ?? [])].filter(Boolean).map(t => matchTerm(words, stems, t)), ...(c.verbs ?? []).map(v => matchTerm(words, stems, v, true))].filter((m): m is { score: number; text: string } => Boolean(m))
    if (!found.length) continue
    if (subject?.size) for (const f of found) if (content(f.text).some(p => subject.has(p))) f.score += 1.5
    const top = found.sort((a, b) => b.score - a.score)[0]
    // Each additional distinct term adds a little confidence.
    const score = top.score + 0.5 * (new Set(found.map(f => f.text)).size - 1)
    const prior = best.get(c.conceptId)
    if (!prior || prior.score < score) best.set(c.conceptId, { conceptId: c.conceptId, label: c.label, term: top.text, score })
  }
  const ranked = [...best.values()].sort((a, b) => b.score - a.score)
  if (!ranked.length) return { kind: 'none' }
  const tied = ranked.filter(m => m.score === ranked[0].score)
  if (tied.length > 1) return { kind: 'ambiguous', candidates: tied.slice(0, 4) }
  return { kind: 'resolved', match: ranked[0], alternatives: ranked.slice(1, 3) }
}
