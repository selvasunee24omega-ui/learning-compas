// Problem- and project-based learning registries (founder direction, Notion PBL extension v0.1, 16 Dec 2026):
// curated problems and projects mapped to canonical Atlas concept IDs. Retrieved first; when none fits, the
// on-the-spot composer (live-wonder.ts) may propose one, clearly labelled. Founder preview only (SRS-02).
export type Problem = { id: string; title: string; band: string; conceptIds: string[]; situation: string; investigate: string[]; tryIdeas: string[]; connects: string; author: string; provenance: string }
export type Project = { id: string; title: string; band: string; conceptIds: string[]; question: string; disciplines: string; expression?: string; author: string; provenance: string }

const preview = import.meta.env.VITE_FOUNDER_PREVIEW === '1'
const problems: Problem[] = preview ? Object.values(import.meta.glob<{ records: Problem[] }>('../content/staging/registries/problems.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []
const projects: Project[] = preview ? Object.values(import.meta.glob<{ records: Project[] }>('../content/staging/registries/projects.json', { eager: true, import: 'default' }))[0]?.records ?? [] : []

/** Problems and projects for a concept: the concept as the first mapping ranks first. */
const rank = <T extends { conceptIds: string[] }>(list: T[], id?: string) => id
  ? list.filter(r => r.conceptIds.includes(id)).sort((a, b) => a.conceptIds.indexOf(id) - b.conceptIds.indexOf(id))
  : []
export const problemsFor = (conceptId?: string) => rank(problems, conceptId)
export const projectsFor = (conceptId?: string) => rank(projects, conceptId)
