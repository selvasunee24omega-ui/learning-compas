// Wonder packs (schema llc.wonder-pack/1): the content every inquiry screen fills from, in the shape of the
// founder's prototype (15 Dec 2026). Packs live as JSON:
//   content/packs/*.json          reviewed and released: every build, families included
//   content/staging/packs/*.json  drafts: founder preview build only, labelled as drafts
// scripts/wonder-pack-check.mjs validates both (npm test runs it).
export type ReadingItem = { title: string; by?: string; about: string; kind?: string; href?: string }
export type ReadingGroup = { title: string; intro?: string; items: ReadingItem[] }
export type DeepContent = {
  id: string
  schema: 'llc.wonder-pack/1'
  status: 'draft' | 'reviewed'
  matchTerms: string[]
  /** Canonical concept from the Master Knowledge Atlas registries this pack is the 6–9 offering view of. */
  conceptId: string
  provenance: { source: string; draftedBy: string; reviewer: string | null; reviewedOn: string | null }
  label: string
  tags: string[]
  questions?: string[]
  words?: { list: string[]; example?: string }
  safety?: string
  hero?: { image: string; alt: string }
  essential: string
  inBrief?: string
  subtopics: { title: string; body: string; author: 'founder' | 'claude' }[]
  misconceptions: { idea: string; actually: string }[]
  beyond: { title: string; about: string }[]
  references: { name: string; about: string; href: string }[]
  reading: ReadingGroup[]
  readingNext?: string[]
  projects?: {
    title: string; question: string; disciplines: string[]; audience: string
    paths: { label: string; sub: string }[]; centre: { label: string; sub: string }
    observe: { title: string; sub: string; heading: string; questions: string[]; forParent: string }
    science: { title: string; sub: string; caption: string; activityTitle: string; activity: string; question: string }
    maths: { title: string; sub: string; question: string; activityTitle: string; activity: string; followUp: string }
    inventor: { title: string; sub: string; people: { name: string; years?: string; about: string }[]; todayTitle: string; today: string; problemTitle: string; problem: string }
    studio: { intro: string; prompt: string; options: string[] }
    reading: { title: string; by: string; about: string }[]
    inner: string[]
    closing: string
  }[]
  inner?: {
    title: string; summary: string
    invitations: { title: string; sub: string; questions: string[]; forParent: string }[]
    away: { title: string; text: string; note: string }
    communication: { text: string; example: string }
  }
  connections?: {
    hub: { label: string; sub: string }[]
    map: { top: string; left: [string, string][]; right: [string, string][]; bottom: [string, string]; caption: string }
    disciplines: { name: string; sub: string; concepts: string[]; doorway: string }[]
    projects: { title: string; question: string; disciplines: string }[]
  }
  /** Problem-based learning: an everyday problem to investigate (PBL extension v0.1). */
  problem?: { title: string; situation: string; investigate: string[]; tryIdeas: string[]; connects: string }
  discover?: { title: string; intro: string; zones?: { id: string; label: string }[]; stages: { name: string; image: string; alt: string; question: string; explanation: string; world: string; author: 'founder' | 'claude' }[] }
}

const released = Object.values(import.meta.glob<DeepContent>('../content/packs/*.json', { eager: true, import: 'default' }))
const drafts = import.meta.env.VITE_FOUNDER_PREVIEW === '1'
  ? Object.values(import.meta.glob<DeepContent>('../content/staging/packs/*.json', { eager: true, import: 'default' })) : []

const words = (text: string) => text.toLowerCase().replace(/[^a-z\s']/g, ' ').split(/\s+/).filter(Boolean)
const matches = (pack: DeepContent, text: string) => {
  const said = ' ' + words(text).join(' ') + ' '
  return pack.matchTerms.some(term => said.includes(' ' + words(term).join(' ') + ' '))
}

/** The pack for a wonder: reviewed packs first; drafts only when asked for (founder preview). */
export const findDeepContent = (text: string, includeDrafts = false) =>
  released.find(pack => matches(pack, text)) ?? (includeDrafts ? drafts.find(pack => matches(pack, text)) : undefined)
