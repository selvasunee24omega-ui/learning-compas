// Understanding a child's question (founder direction, 14 Dec 2026): who or what it is about (the
// subject) and what is puzzling the child about it (the phenomenon). "Do plants sleep at night?" is about
// plants and sleeping at night, not about night. The parse lets the engine stay on the child's own
// phenomenon, and lets questions use the child's words where that is safe.
//
// Conservative by design: anything that does not parse cleanly returns null and the engine falls back to
// questions that do not repeat the child's words. Never parsed: questions about the child or the adult
// themselves (I, me, you), questions naming people, unusual characters, or long sentences.
import { contentStems } from './conceptMention.js'

export type InquiryForm = 'why' | 'how' | 'where' | 'when' | 'yesno' | 'what' | 'inside'
export type ParsedInquiry = {
  form: InquiryForm
  aux: string
  /** As the parent would say it to the child: "plants", "the Moon", "our car". */
  subject: string
  plural: boolean
  /** Base-form verb phrase, or for be-questions what is said of the subject: "sleep at night", "blue". */
  predicate: string
  be: boolean
  modal: boolean
  /** "plants sleep at night", "the Moon follows our car", "the sky is blue". Null when it cannot be formed. */
  clause: string | null
  /** Third-person singular predicate: "sleeps at night", "follows our car". Null for be/modal/past. */
  predicateS: string | null
  subjectStems: string[]
  predicateStems: string[]
}

const be = new Set(['is', 'are', 'was', 'were', 'am'])
const doAux = new Set(['do', 'does'])
const modals = new Set(['can', 'could', 'will', 'would', 'should', 'might', 'may'])
const determiners = new Set(['a', 'an', 'the', 'this', 'that', 'these', 'those', 'some', 'all', 'our', 'your', 'my', 'every', 'many', 'most'])
const proper = new Map(['moon', 'sun', 'earth', 'india', 'mars', 'jupiter', 'venus', 'saturn', 'mercury', 'neptune', 'uranus', 'pluto', 'ganga', 'himalayas'].map(w => [w, w[0].toUpperCase() + w.slice(1)]))
// A preposition after the second word means that word is what is said of the subject, not part of it:
// "a nail sharp at one end" -> "a nail" + "sharp at one end"; "buildings built on foundations" -> "buildings" + "built on foundations".
const prepositions = new Set(['at', 'in', 'on', 'of', 'for', 'to', 'from', 'with', 'by', 'near', 'under', 'over', 'into', 'onto', 'during', 'after', 'before'])
// Words after which the subject cannot continue.
const stopAfterSubject = new Set(['so', 'very', 'too', 'always', 'never', 'not', 'at', 'in', 'on', 'when', 'if', 'than', 'only', 'really', 'still', 'all', 'more', 'less'])
const people = new Set(('they them this that these those there here i me mine myself you yours yourself he him his she her hers they them their ' +
  'paati patti thatha amma appa mummy daddy mama papa grandma grandpa grandmother grandfather mother father mom mum dad ' +
  'brother sister friend teacher aunt uncle cousin baby akka anna didi bhaiya nani nana dadi dada').split(' '))
// Common verbs in children's questions. A word here ends the subject: "do honey bees sleep" -> "honey bees".
const verbs = new Set(('sleep sleeps eat eats grow grows fly flies swim swims breathe breathes see sees hear hears live lives die dies ' +
  'float floats sink sinks melt melts freeze freezes change changes move moves fall falls shine shines glow glows make makes build builds ' +
  'carry carries talk talks know knows feel feels smell smells taste tastes cry cries laugh laughs dream dreams need needs have has get gets ' +
  'turn turns go goes come comes stay stays stick sticks bounce bounces spin spins run runs walk walks jump jumps climb climbs sting stings ' +
  'bite bites hide hides blow blows rain rains snow snows burn burns boil boils cook cooks rot rots rust rusts dissolve dissolves mix mixes ' +
  'stretch stretches bend bends break breaks crack cracks hatch hatches lay lays drink drinks remember remembers count counts think thinks ' +
  'learn learns sing sings play plays work works cost costs earn earns pay pays share shares sound sounds look looks become becomes ' +
  'start starts stop stops last lasts keep keeps happen happens exist exists reach reaches follow follows appear appears disappear disappears ' +
  'wake wakes yawn yawns sneeze sneezes sweat sweats shiver shivers itch itches hurt hurts heal heals bleed bleeds shed sheds migrate migrates ' +
  'hibernate hibernates sparkle sparkles twinkle twinkles echo echoes vibrate vibrates purr purrs bark barks roar roars buzz buzzes hum hums ' +
  'wag wags lick licks chew chews spit spits kick kicks shake shakes fight fights hunt hunts catch catches find finds weigh weighs hold holds ' +
  'let lets get gets give gives take takes use uses wear wears open opens close closes light lights heat heats cool cools dry dries wet wets ' +
  'fit fits pop pops leak leaks drip drips flow flows pour pours spread spreads shrink shrinks swell swells rise rises set sets shrink ' +
  'wobble wobbles roll rolls slide slides fade fades rot rots smell sound feel mean means call calls write writes read reads speak speaks ' +
  'understand understands talk listen listens see watch watches stand stands sit sits lie lies wait waits flower flowers ripen ripens ' +
  'bloom blooms wilt wilts sprout sprouts photosynthesise photosynthesize lay lays croak croaks chirp chirps sting molt molts moult moults ' +
  'glide glides dive dives crawl crawls hop hops slither slithers survive survives travel travels return returns know').split(' '))
const unrepeatable = new Set(('stupid idiot dumb ugly fat hate kill die dead blood sex sexy naked butt poop shit damn hell bloody fool bad ' +
  'kill killed kills gun guns bomb drugs drunk').split(' '))
// Irregular singular forms for the third person.
const thirdPerson = (v: string) => v === 'have' ? 'has' : v === 'do' ? 'does' : v === 'go' ? 'goes' : v === 'be' ? 'is'
  : /(?:s|sh|ch|x|z|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's'
const pluralWord = (w: string) => /^(people|children|mice|geese|teeth|feet|men|women|sheep|deer|fish|cattle)$/.test(w) || (/[^su]s$/.test(w) && w.length > 3)

/** "bats are blind" -> "are bats blind"; "plants sleep at night" -> "do plants sleep at night". Null when unsure. */
function claimAsQuestion(claim: string): string | null {
  const words = claim.trim().split(/\s+/), lower = words.map(x => x.toLowerCase())
  if (lower[0] === 'we') return null   // 'How could we watch we to find out?'
  const at = lower.findIndex((x, k) => k > 0 && k <= 4 && (be.has(x) || modals.has(x)))
  const verb = lower.findIndex((x, k) => k > 0 && k <= 4 && verbs.has(x))
  if (at > 0 && (verb < 0 || at < verb)) return [lower[at], ...words.slice(0, at), ...words.slice(at + 1)].join(' ')
  return verb > 0 && pluralWord(lower[verb - 1]) ? ['do', ...words].join(' ') : null
}

/** Parses a parent-typed child question. Null when it is not a clean, safe-to-repeat question. */
export function parseInquiry(text: string): ParsedInquiry | null {
  let raw = text.normalize('NFKC').replace(/[’]/g, "'").trim().replace(/[?!.]+$/, '').trim()
  // "Amma, why do..." -> start at the question word.
  raw = raw.replace(/^[a-z]+,\s*/i, '')
  // "Is it true that bats are blind?" asks "are bats blind?"; read that way, or not repeated at all.
  const claim = raw.match(/^is it (?:really |actually )?(?:true|a fact) that (.+)$/i)
  if (claim) {
    const asked = claimAsQuestion(claim[1])
    if (!asked) return null
    raw = asked
  }
  if (!raw || raw.split(/\n/).length > 1) return null
  if (!/^[A-Za-z' -]+$/.test(raw)) return null
  const original = raw.split(/\s+/)
  if (original.length < 2 || original.length > 14) return null
  // A capitalised word other than the first, a known place or sky body is probably a name: not repeated.
  if (original.slice(1).some(w => /^[A-Z]/.test(w) && !proper.has(w.toLowerCase()) && w !== 'I')) return null
  const w = original.map(x => x.toLowerCase())
  if (w.some(x => x.includes("'") && !/^[a-z]+'s$/.test(x))) return null
  // Words never repeated back, whatever the question.
  if (w.some(x => unrepeatable.has(x))) return null

  let form: InquiryForm, i = 0
  const head = w[0]
  if (['why', 'how', 'where', 'when'].includes(head)) {
    if (head === 'how' && /^(many|much|long|far|big|old|fast|heavy|tall|come)$/.test(w[1] ?? '')) return null
    form = head as InquiryForm; i = 1
  } else if (head === 'what' && be.has(w[1] ?? '')) {
    form = 'what'; i = 1
  } else if (doAux.has(head) || be.has(head) || modals.has(head)) {
    form = 'yesno'; i = 0
  } else return null

  const aux = w[i]
  if (!aux || !(doAux.has(aux) || be.has(aux) || modals.has(aux))) return null
  const rest = w.slice(i + 1), restOrig = original.slice(i + 1)
  if (!rest.length) return null
  // "Why are there beams of light?" has no subject to repeat; "Why do children not go?" would need its negation rebuilt.
  if (rest[0] === 'there' || rest.includes('not')) return null
  const isBe = be.has(aux), isModal = modals.has(aux)

  // Subject: optional determiner, then nouns up to a verb (do/modal) or one noun, possibly two (be).
  let s = 0
  if (determiners.has(rest[0])) s = 1
  let end = s + 1
  if (!isBe) {
    const v = rest.findIndex((x, k) => k >= s + 1 && k <= s + 3 && verbs.has(x))
    if (v > 0) end = v
  } else if (form !== 'what' && rest.length > s + 2 && rest[s + 2] !== 'than' && !prepositions.has(rest[s + 2]) && !stopAfterSubject.has(rest[s + 2]) && !stopAfterSubject.has(rest[s + 1]) && !determiners.has(rest[s + 1]) && !/(?:y|ful|ous|ish|ive|al|ic|less|est)$/.test(rest[s + 1])) {
    end = s + 2 // "sea water salty" -> "sea water"
  }
  if (form === 'what' && rest[0] === 'inside') {
    // "What is inside the Earth?" -> about the Earth, asking what is inside it.
    const obj = rest.slice(1), objOrig = restOrig.slice(1)
    if (!obj.length || obj.length > 4 || obj.some(x => people.has(x))) return null
    const shown = obj.map((x, k) => proper.get(x) ?? (x === 'my' ? 'your' : x)).join(' ')
    return { form: 'inside', aux, subject: shown, plural: pluralWord(obj[obj.length - 1]), predicate: '', be: true, modal: false, clause: null, predicateS: null,
      subjectStems: contentStems(obj.join(' ')), predicateStems: contentStems('inside') }
  }
  if (form === 'what') { if (/^(in|under|on|at|behind|beyond)$/.test(rest[0])) return null; end = rest.length }
  const subjectWords = rest.slice(0, end)
  // People are never repeated back, including a possessive typed without its apostrophe ('grandmas hair').
  if (!subjectWords.length || subjectWords.length > 4 || subjectWords.some(x => people.has(x) || people.has(x.replace(/s$/, '')))) return null
  if (subjectWords.length === 1 && determiners.has(subjectWords[0])) return null
  const predicateWords = rest.slice(end)
  if (form !== 'what' && (!predicateWords.length || predicateWords.length > 7)) return null
  if (predicateWords.some(x => x === 'i' || x === 'me' || x === 'you')) return null

  // Shown words: lower case, sky bodies and places capitalised; the child's 'my' becomes 'your'.
  const show = (words: string[], orig: string[]) => words.map((x, k) => proper.get(x) ?? (x === 'my' ? 'your' : orig[k] === 'I' ? 'I' : x)).join(' ')
  const subject = show(subjectWords, restOrig.slice(0, end))
  const predicate = show(predicateWords, restOrig.slice(end))
  const last = subjectWords[subjectWords.length - 1]
  const plural = aux === 'do' || aux === 'are' || aux === 'were' ? true : aux === 'does' || aux === 'is' || aux === 'was' ? false : pluralWord(last)
  const [verb, ...tail] = predicateWords
  let clause: string | null = null, predicateS: string | null = null
  if (form !== 'what') {
    if (isBe) clause = `${subject} ${aux === 'am' ? 'is' : aux} ${predicate}`
    else if (isModal) clause = `${subject} ${aux} ${predicate}`
    else {
      predicateS = [thirdPerson(verb), ...show(tail, restOrig.slice(end + 1)).split(' ').filter(Boolean)].join(' ')
      clause = `${subject} ${plural ? predicate : predicateS}`
    }
  }
  return {
    form, aux, subject, plural, predicate, be: isBe, modal: isModal, clause, predicateS,
    subjectStems: contentStems(subjectWords.join(' ')),
    predicateStems: contentStems(predicateWords.join(' ')),
  }
}
