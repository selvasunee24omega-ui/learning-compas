// C01 question screen, as agreed with the founder on 15 Dec 2026 (UI/UX Design Charter: Living Experience
// Shell, "minimal experience screen"). The child's question in their own words, one invitation from the question
// engine, and three small cues (Guide me, Words, Explore). Each cue replaces the focal view instead of
// stacking; Back returns to the question with focus. Remember and Follow a new wonder stay small. The fuller
// toolkit stays reachable through one quiet link, so no depth is lost.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronRight } from 'lucide-react'
import { composeQuestionCollection, type CollectionConcept, type ContentMode, type QuestionCollection } from './question-led/questionCollection'
import { nextMove, startThinking, type Next, type ThinkState } from './question-led/thinkTogether'
import type { InquiryMoment } from './encounter'

type View = 'question' | 'guide' | 'words' | 'explore' | 'answer'
type Step = { asked: string; reply: string; next: Next }

export function QuestionScreen({ words, released, loadDrafts, onRemember, onMore }: {
  words: string
  released: readonly CollectionConcept[]
  loadDrafts?: () => Promise<CollectionConcept[]>
  onRemember: (moments: InquiryMoment[]) => Promise<void>
  onMore: () => void
}) {
  const [drafts, setDrafts] = useState<CollectionConcept[]>()
  useEffect(() => { loadDrafts?.().then(setDrafts).catch(() => setDrafts(undefined)) }, [loadDrafts])
  const mode: ContentMode = drafts ? 'draft-preview' : 'released'
  const concepts = useMemo(() => drafts ? [...released, ...drafts] : [...released], [drafts, released])
  const started = useMemo(() => startThinking(words, concepts, mode), [words, concepts, mode])
  const result: QuestionCollection = 'state' in started ? started.state.thread : started.result
  const shown = result.status === 'collection' || result.status === 'open' ? result : undefined
  const first = shown ? (shown.questions.find(q => q.start) ?? shown.questions[0]) : undefined
  const concept = result.status === 'collection' ? result : undefined
  const parent = concept?.parent
  const draft = concept?.concept.status === 'draft'

  const [view, setView] = useState<View>('question')
  const [thinking, setThinking] = useState<ThinkState | undefined>()
  useEffect(() => { setThinking('state' in started ? started.state : undefined); setSteps([]) }, [started])
  const [steps, setSteps] = useState<Step[]>([])
  const [reply, setReply] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<View>('question')
  useEffect(() => {
    if (view !== 'question') heading.current?.focus()
    else document.querySelector<HTMLButtonElement>(`[data-cue="${opener.current}"]`)?.focus()
  }, [view])
  const open = (next: View) => { opener.current = next; setView(next) }
  const current = [...steps].reverse().find(s => s.next.kind === 'ask')?.next
  const nowAsking = current?.kind === 'ask' ? current.prompt : first?.prompt ?? ''

  function answer(e: FormEvent) {
    e.preventDefault()
    if (!thinking || !reply.trim()) return
    const moved = nextMove(thinking, reply, concepts)
    setThinking(moved.state)
    setSteps(s => [...s, { asked: nowAsking, reply: reply.trim(), next: moved.next }])
    setReply(''); setSaved(false)
  }
  async function remember() {
    setError('')
    const recordedAt = new Date().toISOString()
    const moments: InquiryMoment[] = steps.map(s => ({ invitation: { id: 'think-together', routine: 'investigating', prompt: s.asked, reason: '' }, response: s.reply, recordedAt }))
    try { await onRemember(moments); setSaved(true) } catch (e) { setError(e instanceof Error ? e.message : 'This could not be saved. Your words are still here.') }
  }

  const back = <button type="button" className="text-link cue-back" onClick={() => setView('question')}><ChevronRight size={16} className="flip"/> Back to the question</button>
  const last = steps.at(-1)

  return <section className="question-screen" aria-label="Your child’s question">
    <p className="eyebrow">Your child asked</p>
    <h1 className="child-question">“{words}”</h1>
    {draft && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}

    {result.status === 'safety' && <p className="notice" role="alert">{result.message}</p>}

    {view === 'question' && <div className="focal-card">
      {first ? <>
        <p className="eyebrow">You could ask</p>
        <p className="focal-question">{nowAsking}</p>
        {!last && <p className="step-hint">{first.purpose}</p>}
        {last && last.next.kind !== 'ask' && <NextMove next={last.next}/>}
      </> : result.status !== 'safety' && <p>{'message' in result ? result.message : 'Stay with your child’s own words for now.'}</p>}
      <div className="cues" role="group" aria-label="Ways to continue">
        <button type="button" className="cue" data-cue="guide" onClick={() => open('guide')}>Guide me</button>
        <button type="button" className="cue" data-cue="words" onClick={() => open('words')}>Words</button>
        <button type="button" className="cue" data-cue="explore" onClick={() => open('explore')}>Explore</button>
      </div>
    </div>}

    {view === 'guide' && <div className="focal-card">
      {back}
      <h2 ref={heading} tabIndex={-1}>Think together</h2>
      <p>Ask, then wait. When your child answers, write what they said in your own words.</p>
      {last && <p className="step-hint">Last time: “{last.reply}”</p>}
      {thinking && !thinking.ended ? <form onSubmit={answer}>
        <label className="field"><span>What did your child say?</span><textarea value={reply} onChange={e => setReply(e.target.value)} rows={2}/></label>
        <div className="form-actions">
          <button className="button" type="submit" disabled={!reply.trim()} onClick={() => opener.current = 'guide'}>What next?</button>
          <button type="button" className="text-link" data-cue="answer" onClick={() => open('answer')}>They want the answer</button>
        </div>
      </form> : <p>Nothing more is needed. You can stop here.</p>}
      {last && <NextMove next={last.next} onBack={() => setView('question')}/>}
    </div>}

    {view === 'answer' && <div className="focal-card">
      {back}
      <h2 ref={heading} tabIndex={-1}>If your child asks for the answer</h2>
      <p>{parent?.answer ?? shown?.parent.note ?? 'Say what you know simply, and that it is fine not to know everything.'}</p>
    </div>}

    {view === 'words' && <div className="focal-card">
      {back}
      <h2 ref={heading} tabIndex={-1}>Words</h2>
      {parent?.vocabulary?.length
        ? <><p>Use them naturally if they fit. No need to teach or test them.</p><p className="word-list">{parent.vocabulary.join(' · ')}</p></>
        : <p>Leave room for the words your child already uses.</p>}
      {parent?.understanding && <p className="step-hint"><strong>For you:</strong> {parent.understanding}</p>}
    </div>}

    {view === 'explore' && <div className="focal-card">
      {back}
      <h2 ref={heading} tabIndex={-1}>Explore</h2>
      {parent?.tryTogether ? <p><strong>Something to try together.</strong> {parent.tryTogether}</p> : <p>Look, listen or try something small together, whenever your child wants to.</p>}
      <button type="button" className="text-link" onClick={onMore}>More ways to explore <ChevronRight size={16}/></button>
    </div>}

    <div className="quiet-actions">
      {steps.length > 0 && <button type="button" className="text-link" onClick={() => void remember()} disabled={saved}>{saved ? 'Remembered' : 'Remember'}</button>}
      <a className="text-link" href="#wonder">Follow a new wonder</a>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
  </section>
}

function NextMove({ next, onBack }: { next: Next; onBack?: () => void }) {
  switch (next.kind) {
    case 'ask': return <div className="next-move"><p className="eyebrow">Next, you could ask</p><p className="focal-question">{next.prompt}</p>{onBack && <button type="button" className="text-link" onClick={onBack}>Back to the question</button>}</div>
    case 'answer': return <div className="next-move"><p className="eyebrow">Your child wants the answer</p><p>{next.answer ?? next.note}</p><p className="step-hint">{next.then}</p></div>
    case 'safety': return <div className="next-move notice" role="alert"><p>{next.message}</p></div>
    case 'rest': return <div className="next-move"><p>{next.message}</p>{next.tryTogether && <p><strong>Something to try together.</strong> {next.tryTogether}</p>}</div>
    case 'new-wonder': return <div className="next-move"><p>{next.message}</p><p className="focal-question">“{next.question}”</p></div>
    default: return <div className="next-move"><p>{next.message}</p></div>
  }
}
