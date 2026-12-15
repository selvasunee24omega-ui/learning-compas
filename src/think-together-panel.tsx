// "Think about it together": the question collection and Think Together inside the parent app.
// A parent types the child's question in the child's words, gets one question to start with and others to
// choose from, then tells the app what the child said and gets one next move at a time. Nothing here is saved:
// the child's replies stay on this screen until the parent starts again or leaves (founder decision, Oct 2026:
// parent paraphrase only, no recording). Families see reviewed content only; the founder review build can add
// staged drafts, labelled as drafts.
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { composeQuestionCollection, type CollectionConcept, type ContentMode, type QuestionCollection } from './question-led/questionCollection'
import { nextMove, startThinking, thinkingTrace, type Next, type ThinkState } from './question-led/thinkTogether'

type Step = { reply: string; next: Next }

export function ThinkTogetherPanel({ released, loadDrafts }: { released: readonly CollectionConcept[]; loadDrafts?: () => Promise<CollectionConcept[]> }) {
  const [words, setWords] = useState('')
  const [asked, setAsked] = useState('')
  const [useDrafts, setUseDrafts] = useState(false)
  const [drafts, setDrafts] = useState<CollectionConcept[]>()
  const [result, setResult] = useState<QuestionCollection>()
  const [thinking, setThinking] = useState<ThinkState>()
  const [steps, setSteps] = useState<Step[]>([])
  const [reply, setReply] = useState('')
  const [notice, setNotice] = useState('')
  const mode: ContentMode = useDrafts && drafts ? 'draft-preview' : 'released'
  const concepts = useMemo(() => mode === 'draft-preview' && drafts ? [...released, ...drafts] : [...released], [mode, drafts, released])

  async function chooseDrafts(on: boolean) {
    setUseDrafts(on)
    if (on && !drafts && loadDrafts) {
      setNotice('Loading draft knowledge…')
      try { setDrafts(await loadDrafts()); setNotice('') } catch { setUseDrafts(false); setNotice('Draft knowledge could not be loaded.') }
    }
  }
  function begin(question: string) {
    const q = question.trim()
    if (!q) return
    setAsked(q); setWords(q); setSteps([]); setReply('')
    const started = startThinking(q, concepts, mode)
    if ('state' in started) { setThinking(started.state); setResult(started.state.thread) } else { setThinking(undefined); setResult(started.result) }
  }
  function submit(e: FormEvent) { e.preventDefault(); begin(words) }
  function answer(e: FormEvent) {
    e.preventDefault()
    if (!thinking || !reply.trim()) return
    const moved = nextMove(thinking, reply, concepts)
    setThinking(moved.state); setSteps(s => [...s, { reply: reply.trim(), next: moved.next }]); setReply('')
  }
  function clear() { setWords(''); setAsked(''); setResult(undefined); setThinking(undefined); setSteps([]); setReply('') }

  const trace = thinking ? thinkingTrace(thinking) : undefined
  const shown = result && (result.status === 'collection' || result.status === 'open') ? result : undefined
  const first = shown ? (shown.questions.find(q => q.start) ?? shown.questions[0]) : undefined
  const others = shown ? shown.questions.filter(q => q !== first) : []
  const draft = shown?.status === 'collection' && shown.concept.status === 'draft'
  const parent = shown?.status === 'collection' ? shown.parent : undefined

  return <section className="collection think-together" aria-labelledby="think-together-title">
    <h2 id="think-together-title">Think about it together</h2>
    <p>Type your child’s question in their own words. You’ll get one question to start with and ideas for what to ask next. Nothing here is saved.</p>
    {loadDrafts && <label className="founder-toggle"><input type="checkbox" checked={useDrafts} onChange={e => void chooseDrafts(e.target.checked)}/> Founder review: include draft knowledge (not reviewed; never shown to families)</label>}
    {notice && <p className="notice" role="status">{notice}</p>}
    <form onSubmit={submit}>
      <label className="field"><span>Your child’s question</span><textarea value={words} onChange={e => setWords(e.target.value)} placeholder="Why do leaves change colour?" rows={2}/></label>
      <div className="form-actions"><button className="button" type="submit" disabled={!words.trim()}>Find questions to ask</button>{result && <button type="button" className="secondary-button" onClick={clear}>Start again</button>}</div>
    </form>

    {result?.status === 'safety' && <p className="notice" role="alert">{result.message}</p>}
    {result?.status === 'gap' && <p className="notice" role="status">{result.message}</p>}
    {result?.status === 'ambiguous' && <div className="notice" role="status"><p>{result.message}</p><p>Add a word to the question to say which you mean: {result.choices.map(c => c.label).join(', ')}.</p></div>}

    {shown && first && <div className="tt-result" aria-live="polite">
      {draft && <p className="draft-label">Draft knowledge — not reviewed</p>}
      {shown.status === 'collection' && !shown.onPhenomenon && <p className="step-hint">This touches on {shown.concept.label}, which is near your child’s question but may not answer it.</p>}
      <p className="eyebrow">Start with</p>
      <p className="tt-start">{first.prompt}</p>
      <p className="step-hint">{first.purpose}</p>
      {first.followUps.length > 0 && <ul className="tt-follow">{first.followUps.slice(0, 3).map(f => <li key={f.when}><strong>{f.when}</strong> {f.ask}</li>)}</ul>}

      {others.length > 0 && <details><summary>Other questions you could ask ({others.length})</summary><ul className="tt-list">{others.map(q => <li key={q.prompt}>{q.prompt}<span className="step-hint"> {q.purpose}</span></li>)}</ul></details>}
      {parent && (parent.understanding || parent.commonIdea || parent.tryTogether || parent.vocabulary?.length) && <details><summary>For you, before you ask</summary><div className="tt-parent">
        {parent.understanding && <p><strong>Good to know.</strong> {parent.understanding}</p>}
        {parent.commonIdea && <p><strong>A common idea.</strong> {parent.commonIdea}</p>}
        {parent.tryTogether && <p><strong>Something to try together.</strong> {parent.tryTogether}</p>}
        {parent.vocabulary?.length ? <p><strong>Words you might use.</strong> {parent.vocabulary.join(', ')}</p> : null}
      </div></details>}
      {(parent?.answer || shown.parent.note) && <details><summary>If your child asks for the answer</summary><div className="tt-parent"><p>{parent?.answer ?? shown.parent.note}</p></div></details>}
      {shown.parent.safetyNote && <p className="notice">{shown.parent.safetyNote}</p>}
      <details><summary>How to use these questions</summary><ul className="tt-list">{shown.parent.howToUse.map(h => <li key={h}>{h}</li>)}</ul></details>

      {thinking && <div className="tt-together">
        <h3>Then, think together</h3>
        <p>Ask the first question and wait. When your child answers, write what they said in your own words. You’ll get one next step.</p>
        {steps.map((s, i) => <div key={i} className="tt-step">
          <p className="tt-reply"><span className="eyebrow">Your child said</span> {s.reply}</p>
          <NextMove next={s.next} onFollow={q => begin(q)}/>
        </div>)}
        {!thinking.ended && <form onSubmit={answer}>
          <label className="field"><span>What did your child say?</span><textarea value={reply} onChange={e => setReply(e.target.value)} rows={2} placeholder="She thinks the leaves get tired."/></label>
          <div className="form-actions"><button className="button" type="submit" disabled={!reply.trim()}>What next?</button></div>
        </form>}
        {trace && (trace.ideas.length || trace.noticed.length || trace.questions.length) ? <div className="tt-trace">
          <h3>Your child’s thinking so far</h3>
          {trace.ideas.length > 0 && <p><strong>Ideas:</strong> {trace.ideas.map(t => `“${t}”`).join(' · ')}</p>}
          {trace.noticed.length > 0 && <p><strong>Noticed:</strong> {trace.noticed.map(t => `“${t}”`).join(' · ')}</p>}
          {trace.questions.length > 0 && <p><strong>New questions:</strong> {trace.questions.map(t => `“${t}”`).join(' · ')}</p>}
          {trace.changed && <p><strong>How the idea moved:</strong> {trace.changed}</p>}
          <p className="step-hint">This stays on this screen only. To keep the question, write it under “Keep a question” below.</p>
        </div> : null}
      </div>}
      {asked && <p className="step-hint">Your question: “{asked}”</p>}
    </div>}
  </section>
}

function NextMove({ next, onFollow }: { next: Next; onFollow: (question: string) => void }) {
  switch (next.kind) {
    case 'ask': return <div className="tt-next"><p className="eyebrow">Next, you could ask</p><p className="tt-start">{next.prompt}</p><p className="step-hint">{next.why}</p></div>
    case 'answer': return <div className="tt-next"><p className="eyebrow">Your child wants the answer</p>{next.answer ? <p>{next.answer}</p> : <p>{next.note}</p>}<p className="step-hint">{next.then}</p></div>
    case 'pause': return <div className="tt-next"><p>{next.message}</p></div>
    case 'safety': return <div className="tt-next notice" role="alert"><p>{next.message}</p></div>
    case 'rest': return <div className="tt-next"><p>{next.message}</p>{next.tryTogether && <p><strong>Something to try together.</strong> {next.tryTogether}</p>}</div>
    case 'new-wonder': return <div className="tt-next"><p>{next.message}</p><p className="tt-start">“{next.question}”</p>{next.start && <p className="step-hint">You could start with: {next.start}</p>}<button type="button" className="secondary-button" onClick={() => onFollow(next.question)}>Follow this new question</button></div>
  }
}
