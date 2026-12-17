// Problem- and project-based learning registries (founder direction, Notion PBL extension v0.1, 16 Dec 2026):
// curated problems and projects mapped to canonical Atlas concept IDs. Retrieved first; when none fits, the
// on-the-spot composer (live-wonder.ts) may propose one, clearly labelled. Founder preview only (SRS-02).
export type Problem = { id: string; title: string; band: string; conceptIds: string[]; situation: string; investigate: string[]; tryIdeas: string[]; connects: string; safety?: string; author: string; provenance: string }
export type Project = { id: string; title: string; band: string; conceptIds: string[]; question: string; disciplines: string; expression?: string; safety?: string; author: string; provenance: string }

const preview = import.meta.env.VITE_FOUNDER_PREVIEW === '1'
const problems: Problem[] = preview ? Object.values(import.meta.glob<{ records: Problem[] }>('../content/staging/registries/problems.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
const projects: Project[] = preview ? Object.values(import.meta.glob<{ records: Project[] }>('../content/staging/registries/projects.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []

/** Problems and projects for a concept: the concept as the first mapping ranks first. */
const rank = <T extends { conceptIds: string[] }>(list: T[], id?: string) => id
  ? list.filter(r => r.conceptIds.includes(id)).sort((a, b) => a.conceptIds.indexOf(id) - b.conceptIds.indexOf(id))
  : []
export const problemsFor = (conceptId?: string) => rank(problems, conceptId)
export const projectsFor = (conceptId?: string) => rank(projects, conceptId)

// Resources to explore: pages on other sites that allow linking (rights checked in sources.json).
export type Resource = { id: string; source: string; title: string; href: string; conceptIds: string[]; about: string; audience?: string }
type Source = { id: string; name: string; linkAllowed: boolean }
const resources: Resource[] = preview ? Object.values(import.meta.glob<{ records: Resource[] }>('../content/staging/registries/resources.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
const sources: Source[] = preview ? Object.values(import.meta.glob<{ records: Source[] }>('../content/staging/registries/sources.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
export const sourceName = (id: string) => sources.find(s => s.id === id)?.name ?? id
export const resourcesFor = (conceptId?: string) => rank(resources, conceptId)
  .filter(r => sources.find(s => s.id === r.source)?.linkAllowed && r.href.startsWith('https://'))

// Pictures, music and sound from the founder's repository, attached to Atlas concepts (draft, founder preview).
export type ArtMusic = { id: string; work: string; by: string; kind: string; note: string; conceptIds: string[]; href?: string; parentPreview?: boolean }
const artMusic: ArtMusic[] = preview ? Object.values(import.meta.glob<{ records: ArtMusic[] }>('../content/staging/registries/art-music.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
export const artMusicFor = (conceptId?: string) => rank(artMusic, conceptId)

// Videos and audio from the founder's repositories, attached to Atlas concepts (draft, founder preview). Links only.
export type WatchListen = { id: string; title: string; provider: string; kind: 'video' | 'audio'; href: string; note: string; conceptIds: string[]; parentPreview?: boolean; access?: string }
const watchListen: WatchListen[] = preview ? Object.values(import.meta.glob<{ records: WatchListen[] }>('../content/staging/registries/watch-listen.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
export const watchListenFor = (conceptId?: string) => rank(watchListen, conceptId)

// Spoken family games (founder request, 16 Dec 2026; draft, founder preview). The whole collection is at #games,
// reached from "Inspire me" on Today; a wonder offers a game only when the game is mapped to its concept.
export type Game = { id: string; title: string; group: string; invite: string; how: string; gentler: string; further: string; conceptIds: string[]; note?: string; credit?: string; deck: 'secret' | 'four' | 'lean' | 'turns' | 'reveal' | 'plain' | 'dots' | 'none'; cards?: GameCard[]; cardAsk?: string; moreLabel?: string }
export type GameCard = { t: string; list?: string[]; more?: string; fresh?: boolean }
export const games: Game[] = preview ? Object.values(import.meta.glob<{ records: Game[] }>('../content/staging/registries/games.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
export const gamesFor = (conceptId?: string) => rank(games, conceptId)
