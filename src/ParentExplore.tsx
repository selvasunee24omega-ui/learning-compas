import { useEffect, useRef, useState } from 'react'
import { BookOpen, Compass, FolderOpen, House } from 'lucide-react'
import { parentNavigation } from './parent-navigation'
import { browseConcept } from './question-led/parentBrowse'
import { VerifiedVisual } from './VerifiedVisual'
import verifiedToolkit from 'virtual:compass-toolkit'
import type { BrowseNode } from './question-led/browseRegistry'
import type { ResourceKind } from './pedagogy'
import { exploreConcepts, type ConceptBase } from './concept-base'

const doorwayIcons = { everyday:House, domains:BookOpen, interests:Compass, experiences:FolderOpen }
const resourceLabels: Record<ResourceKind, string> = {
  read:'Books and reading', look:'Art and visual material', listen:'Music and listening',
  online:'Reference and online resources', experiment:'Activities and experiments',
  creative:'Expression', project:'Projects', field:'Field experiences', math:'Mathematics',
}
const href = (id = '') => '#parent-explore' + (id ? '/' + id : '')

function findPath(id: string, nodes = parentNavigation): BrowseNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node]
    const path = findPath(id, node.children ?? [])
    if (path.length) return [node, ...path]
  }
  return []
}
function matchingPaths(query: string, nodes: readonly BrowseNode[], parents: BrowseNode[] = []): BrowseNode[][] {
  return nodes.flatMap(node => {
    const path = [...parents, node]
    return [
      ...(node.label.toLowerCase().includes(query) ? [path] : []),
      ...matchingPaths(query, node.children ?? [], path),
    ]
  })
}
function ConceptResources({ node }: {node: BrowseNode}) {
  const concepts = (node.conceptIds ?? []).flatMap(id => {
    const result = browseConcept(node, id, verifiedToolkit)
    return result ? [result] : []
  })
  return <section aria-label="Reviewed material">
    {!concepts.length && <p>No reviewed material is available for {node.label} yet.</p>}
    {concepts.map(concept => <div key={concept.conceptId}>
      {concept.offerings.map(offering => <p key={offering.id}>{offering.target}</p>)}
      {concept.groups.map(group => <details key={group.kind}>
        <summary>{resourceLabels[group.kind]}</summary>
        {group.resources.map(resource => <details key={resource.id}>
          <summary>{resource.title}</summary>
          <VerifiedVisual resourceId={resource.id} conceptId={concept.conceptId} fallback={resource.instruction}/>
          {resource.detail?.library && <p>{resource.detail.library.creator} · {resource.detail.library.identifier}</p>}
          <p>{resource.detail?.safety}</p>
          <p>Source: {resource.source}</p>
          {resource.href && <a className="text-link" href={resource.href} target="_blank" rel="noreferrer">Open resource (new tab)</a>}
        </details>)}
      </details>)}
    </div>)}
  </section>
}

// Inner topics: the Knowledge Atlas concepts behind a heading (founder preview, candidate links).
function AtlasTopics({ path, onWonder }: { path: BrowseNode[]; onWonder?: (words: string, context: string) => void }) {
  const node = path.at(-1)!
  const own = exploreConcepts(node.id)
  const inherited = !own?.concepts.length ? [...path].reverse().slice(1).map(n => exploreConcepts(n.id)).find(x => x?.concepts.length) : undefined
  const found = own?.concepts.length ? own : inherited
  const [all, setAll] = useState(false)
  if (!found) return null
  const shown = all ? found.concepts : found.concepts.slice(0, 12)
  const where = path.map(n => n.label).join(' › ')
  return <section className="atlas-topics" aria-labelledby="atlas-topics-title">
    <h2 id="atlas-topics-title">{inherited ? 'In this part of the Knowledge Atlas' : 'Inside ' + node.label}</h2>
    <p className="draft-label">Founder preview · draft links to the Knowledge Atlas, not yet reviewed</p>
    {inherited && <p className="step-hint">No concept is linked to {node.label} itself yet. These belong to the wider heading.</p>}
    <ul className="atlas-topic-list">{shown.map(c => <AtlasTopic key={c.conceptId} concept={c} where={where} onWonder={onWonder}/>)}</ul>
    {shown.length < found.concepts.length && <button type="button" className="text-link" onClick={() => setAll(true)}>Show all {found.concepts.length}</button>}
  </section>
}
function AtlasTopic({ concept, where, onWonder }: { concept: ConceptBase; where: string; onWonder?: (words: string, context: string) => void }) {
  const question = concept.questions[0]?.text
  const about = concept.offering69 ?? concept.understanding ?? concept.answer
  return <li><details>
    <summary>{concept.label[0].toUpperCase() + concept.label.slice(1)}</summary>
    {about && <p>{about}</p>}
    {concept.questions.length > 0 && <ul className="atlas-questions">{concept.questions.slice(0, 3).map(q => <li key={q.text}>{q.text}</li>)}</ul>}
    {concept.encounter && <p className="step-hint">To try: {concept.encounter}</p>}
    {!about && !concept.questions.length && <p className="step-hint">The Atlas holds this concept, but its teaching record is not written yet.</p>}
    {onWonder && <button type="button" className="text-link" onClick={() => onWonder(question ?? concept.label, 'Began: Explore › ' + where + ' › ' + concept.label + '\nAtlas concept: ' + concept.conceptId)}>Explore this as a wonder</button>}
  </details></li>
}

export function ParentExplore({ id, onWonder }: {id?: string; onWonder?: (words: string, context: string) => void}) {
  const [query,setQuery] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const expanded = useRef(new Set<string>())
  const path = id ? findPath(id) : []
  const node = path.at(-1)
  const interests = parentNavigation.find(item => item.id === 'interests')
  const term = query.trim().toLowerCase()
  const matches = term && interests ? matchingPaths(term, interests.children ?? []) : []

  useEffect(() => {
    heading.current?.focus({preventScroll:true})
  }, [id])

  return <section className="parent-explore" aria-labelledby="parent-explore-title">
    {id && <nav className="browse-crumbs" aria-label="Exploration path">
      <a href={href()}>Explore the World</a>
      {path.slice(0,-1).map(item => <a key={item.id} href={href(item.id)}>{item.label}</a>)}
    </nav>}
    <h1 id="parent-explore-title" tabIndex={-1} ref={heading}>{node?.label ?? (id ? 'Exploration topic unavailable' : 'Explore the World')}</h1>
    {!id && <>
      <p>Choose something you’d like to explore together.</p>
      <div className="doorway-grid">
        {parentNavigation.map(item => {
          const Icon = doorwayIcons[item.id as keyof typeof doorwayIcons]
          return <a key={item.id} href={href(item.id)}>{Icon && <Icon aria-hidden="true" size={24}/>}<span>{item.label}</span></a>
        })}
      </div>
    </>}
    {node?.id === 'interests' && <div className="interest-search">
      <label className="field"><span>Search interests</span>
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      {term && <>
        <p role="status">{matches.length ? matches.length + ' matching topics' : 'No matching topic. Try another word or bring your own question.'}</p>
        {matches.length ? <ul>{matches.map(items => <li key={items.at(-1)!.id}>
          <a className="text-link" href={href(items.at(-1)!.id)}>{items.map(item => item.label).join(' › ')}</a>
        </li>)}</ul> : <a className="text-link" href="#wonder">Bring a question</a>}
      </>}
    </div>}
    {node?.children?.map(child => child.children?.length
      ? <details className="browse-branch" key={child.id} open={expanded.current.has(child.id)} onToggle={event => {
          if (event.currentTarget.open) expanded.current.add(child.id)
          else expanded.current.delete(child.id)
        }}>
          <summary>{child.label}</summary>
          <a className="text-link" href={href(child.id)}>Explore {child.label}</a>
          <ul>{child.children.map(item => <li key={item.id}><a href={href(item.id)}>{item.label}</a></li>)}</ul>
        </details>
      : <a className="browse-leaf" key={child.id} href={href(child.id)}>{child.label}</a>)}
    {node && <AtlasTopics key={node.id} path={path} onWonder={onWonder}/>}
    {node && (!node.children?.length || node.conceptIds?.length) && <ConceptResources node={node}/>}
    {id && !node && <a className="text-link" href={href()}>See all exploration pathways</a>}
  </section>
}
