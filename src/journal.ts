import { feedbackLabels } from './thinking-practices.js'
import { routines } from './encounter.js'
import type { InquiryMoment, Invitation, Routine } from './encounter.js'

export type Observation = { id: string; date: string; title: string; place: string; senses: string; surprise: string; question?: string; photo?: string }
export type InquiryParent = { inquiryId:string; resourceId?:string }
export type Question = { id: string; date: string; title: string; observationId?: string; photo?: string; parentInquiry?:InquiryParent; parentQuestionId?: string; intention?: string; context?: string; archived?: boolean }
export type Exploration = { id: string; date: string; questionId: string; notes: string[]; photo?: string; resumeStep?: number; followUpQuestionId?: string }
export type InquirySource = { kind: 'observation' | 'question'; id: string }
export type Inquiry = {
  id: string
  date: string
  source: InquirySource
  words: string
  moments: InquiryMoment[]
  invitation: Invitation | null
  skipped: string[]
  override?: Routine
  parent?: InquiryParent
}
export const understandingKinds = ['question','hypothesis','observation','explanation','revision','unclear'] as const
export type UnderstandingEntry = {id:string;questionId:string;date:string;words:string;kind:typeof understandingKinds[number];voice:'child'|'parent';context?:string;revises?:string}
export type Journal = { observations: Observation[]; questions: Question[]; explorations: Exploration[]; inquiries?: Inquiry[]; understanding?: UnderstandingEntry[] }
export const steps = ['What do we already think?', 'What can we observe?', 'What could we try?', 'What materials do we need?', 'What should we look for?', 'What did we discover?', 'What new question emerged?', 'What could we draw or make? How did exploring feel?']
export const hints = ['Take turns sharing a guess. What made you think of it?', 'Choose something nearby you can look at or listen to together.', 'Try changing one thing and see what happens.', 'Start with things you already have at home.', 'What might stay the same? What could change?', 'Describe what happened in your own words.', 'Did something you saw make you wonder again?', 'A sketch, a few words, or a quiet moment are all welcome.']
export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
function daysAgo(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return dateKey(date)
}
export function readable(date: string) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })
}
const sample: Journal = {
  observations: [
    {id:'o1', date:daysAgo(2), title:'Rain beads on a leaf', place:'On the balcony', senses:'The drops looked like tiny glass marbles. They rolled off when we tilted the leaf.', surprise:'One leaf stayed dry after we shook it.'},
    {id:'o2', date:daysAgo(5), title:'A feather on the path', place:'At the park', senses:'It had a soft grey edge and a white stripe down the middle.', surprise:'It spun as it fell.'},
  ],
  questions: [
    {id:'q1', date:daysAgo(1), title:'Why do birds fly together?'},
    {id:'q2', date:daysAgo(2), title:'Where does rain go after it lands?'},
    {id:'q3', date:daysAgo(3), title:'Why do some leaves have different shapes?'},
    {id:'q4', date:daysAgo(4), title:'What happens to a shadow when we move the light?'},
  ],
  explorations: [{id:'e1', date:daysAgo(4), questionId:'q4', notes:['We guessed the shadow would move.', 'We looked at the edge of the shadow.', 'We moved the torch closer to a toy.', 'A toy, a torch and a wall.', 'We watched the size of the shadow.', 'The shadow grew as the torch got closer to the toy.', 'Can two lights make two shadows?', 'We drew around the toy’s shadow.']}],
}
const key = 'learning-compass.journal.v1'
export function validJournal(v: unknown): v is Journal {
 if(!v||typeof v!=='object')return false
 const j=v as Journal
 const base=(x:any)=>x&&typeof x.id==='string'&&typeof x.date==='string'
 const photo=(x:any)=>x.photo===undefined||(typeof x.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.photo)&&x.photo.length<=2000000)
 const invitation = (i: Invitation) => i && typeof i.id === 'string'
   && Object.hasOwn(routines, i.routine) && typeof i.prompt === 'string' && typeof i.reason === 'string'
 const validFeedback = (feedback: InquiryMoment['resourceFeedback']) => feedback === undefined ||
   (feedback && typeof feedback.resourceId === 'string' && Boolean(feedback.resourceId.trim())
    && (feedback.status === undefined || Object.hasOwn(feedbackLabels,feedback.status))
    && (feedback.familyTitle === undefined || typeof feedback.familyTitle === 'string'))
 const parent = (link: InquiryParent | undefined) => link === undefined || (link && typeof link.inquiryId === 'string'
   && (link.resourceId === undefined || typeof link.resourceId === 'string'))
 const inquiries = j.inquiries === undefined || (Array.isArray(j.inquiries) && j.inquiries.every(i =>
   base(i) && parent(i.parent) && i.source && ['observation','question'].includes(i.source.kind) && typeof i.source.id === 'string'
   && typeof i.words === 'string' && (i.invitation === null || invitation(i.invitation))
   && (i.override === undefined || Object.hasOwn(routines, i.override))
   && Array.isArray(i.skipped) && i.skipped.every(id => typeof id === 'string')
   && Array.isArray(i.moments) && i.moments.every(m => m && invitation(m.invitation)
     && validFeedback(m.resourceFeedback) && typeof m.response === 'string' && (m.refinedQuestion === undefined || typeof m.refinedQuestion === 'string')
     && typeof m.recordedAt === 'string' && photo(m))))
 return inquiries && validUnderstanding(j.understanding,j.questions) && Array.isArray(j.observations)&&Array.isArray(j.questions)&&Array.isArray(j.explorations)&&j.observations.every(x=>base(x)&&['title','place','senses','surprise'].every(k=>typeof (x as any)[k]==='string')&&photo(x))&&j.questions.every(x=>base(x)&&parent(x.parentInquiry)&&[x.parentQuestionId,x.intention,x.context].every(v=>v===undefined||typeof v==='string')&&(x.archived===undefined||typeof x.archived==='boolean')&&typeof x.title==='string'&&photo(x))&&j.explorations.every(x=>base(x)&&typeof x.questionId==='string'&&Array.isArray(x.notes)&&x.notes.length===steps.length&&x.notes.every(n=>typeof n==='string')&&photo(x)
   && (x.resumeStep === undefined || (Number.isInteger(x.resumeStep) && x.resumeStep >= 0 && x.resumeStep < steps.length)))
}
function readJournal(): Journal {
  const saved = localStorage.getItem(key)
  if (saved === null) return sample
  const parsed: unknown = JSON.parse(saved)
  if (!validJournal(parsed)) throw new Error('Invalid journal storage; original data retained')
  return parsed
}
export const journalStore = {
  read: readJournal,
  exportRaw: () => localStorage.getItem(key),
  async update(update: (latest: Journal) => Journal): Promise<Journal> {
    function write() {
      const journal = update(readJournal())
      if (!validJournal(journal)) throw new Error('Invalid journal')
      localStorage.setItem(key, JSON.stringify(journal))
      return journal
    }
    return navigator.locks ? navigator.locks.request(key, write) : write()
  },
}
export function parseJournalBackup(raw:string):Journal {
  if(raw.length>12_000_000) throw new Error('Backup is too large')
  const parsed:unknown=JSON.parse(raw)
  if(!parsed || typeof parsed!=='object' || !('version' in parsed) || parsed.version!==1 || !validJournal(parsed)) throw new Error('Unsupported or invalid journal backup')
  const {observations,questions,explorations,inquiries,understanding}=parsed
  const unique=(records:{id:string}[])=>{
    const ids=new Set(records.map(record=>record.id))
    if(ids.size!==records.length||records.some(record=>!record.id.trim()))throw new Error('Duplicate or empty record identifier')
    return ids
  }
  const observationIds=unique(observations),questionIds=unique(questions),inquiryIds=unique(inquiries??[])
  unique(explorations)
  const linked=(id:unknown,ids:Set<string>)=>id===undefined||(typeof id==='string'&&ids.has(id))
  if(questions.some(q=>!linked(q.observationId,observationIds)||!linked(q.parentQuestionId,questionIds)||!linked(q.parentInquiry?.inquiryId,inquiryIds))||
    explorations.some(e=>!questionIds.has(e.questionId)||!linked(e.followUpQuestionId,questionIds))||
    (inquiries??[]).some(i=>!(i.source.kind==='question'?questionIds:observationIds).has(i.source.id)||!linked(i.parent?.inquiryId,inquiryIds)))
    throw new Error('Backup contains missing record references')
  return {observations,questions,explorations,inquiries:inquiries??[],understanding:understanding??[]}
}
export function downloadJournal(journal: Journal) {
  const backup = new Blob([JSON.stringify({ version: 1, ...journal }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(backup)
  const link = document.createElement('a')
  link.href = url
  link.download = 'learning-compass-' + dateKey() + '.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export async function prepareImage(file: File) {
  if (!['image/jpeg','image/png'].includes(file.type) || file.size > 8*1024*1024 || file.size === 0) throw new Error('Choose a JPEG or PNG under 8 MB')
  const image = await createImageBitmap(file)
  try {
    if(image.width*image.height>24000000) throw new Error('Image dimensions too large')
    const scale = Math.min(1, 1000 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image processing unavailable')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.78)
  } finally { image.close() }
}

// Optional continuity metadata; no automatic recording or completion status.
export function findWonders(questions: readonly Question[], query: string, includeArchived = false): Question[] {
 const active = questions.filter(q => includeArchived || !q.archived)
 if (!query.trim()) return active
 const terms = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(t => t.length > 2 && !['the','what','was','when','about','she','wanted','something','find','out','were'].includes(t)) ?? [])]
 if (!terms.length) return []
 return active.map(q => ({q,score:terms.filter(t=>[q.title,q.context,q.intention].join(' ').toLowerCase().includes(t)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.q)
}
export function setWonderArchived(journal: Journal, id: string, archived: boolean): Journal {
 return {...journal,questions:journal.questions.map(q=>q.id===id?{...q,archived}:q)}
}

export function validUnderstanding(value:unknown,questions:unknown):value is UnderstandingEntry[]|undefined {
 if(value===undefined)return true
 if(!Array.isArray(value)||!Array.isArray(questions))return false
 const ids=new Map<string,UnderstandingEntry>()
 for(const e of value){
  if(!e||typeof e.id!=='string'||!e.id.trim()||ids.has(e.id)||typeof e.questionId!=='string'||!questions.some(q=>q?.id===e.questionId)||typeof e.date!=='string'||typeof e.words!=='string'||!e.words.trim()||!understandingKinds.includes(e.kind)||!['child','parent'].includes(e.voice)||(e.context!==undefined&&typeof e.context!=='string'))return false
  if(e.revises!==undefined&&(typeof e.revises!=='string'||ids.get(e.revises)?.questionId!==e.questionId))return false
  ids.set(e.id,e)
 }
 return true
}
export function appendUnderstanding(journal:Journal,entry:UnderstandingEntry):Journal {
 const understanding=[...(journal.understanding??[]),{...entry}]
 if(!validUnderstanding(understanding,journal.questions))throw new Error('Invalid understanding entry')
 return {...journal,understanding}
}
export function understandingJourney(journal:Journal,questionId:string){
 return (journal.understanding??[]).filter(e=>e.questionId===questionId)
}

export function recallUnderstanding(journal:Journal,query:string,includeArchived=false){
 const terms=[...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(t=>t.length>2&&!['the','what','was','when','about','she','wanted','something','find','out','were','how','does','why','and','with','this','that'].includes(t))??[])]
 if(!terms.length)return []
 return journal.questions.filter(q=>includeArchived||!q.archived).map(question=>{
  const entries=understandingJourney(journal,question.id)
  const matching=entries.filter(e=>terms.some(t=>[e.words,e.context].join(' ').toLowerCase().includes(t)))
  const score=terms.filter(t=>[question.title,question.context,question.intention,...matching.flatMap(e=>[e.words,e.context])].join(' ').toLowerCase().includes(t)).length
  return {question,matching,score}
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score)
}

export function deleteUnderstanding(journal:Journal,id:string):Journal {
 if(!journal.understanding?.some(e=>e.id===id))return journal
 return {...journal,understanding:journal.understanding.filter(e=>e.id!==id).map(e=>{
  if(e.revises!==id)return e
  const {revises,...retained}=e
  return retained
 })}
}
