// Founder review: renders the draft-preview question collection for the natural inquiry corpus as Markdown,
// with the starting question, follow-ups and the parent's short answer. Draft content; nothing here is approved.
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts as allDrafts} from './science-inquiry-probe.mjs'
import {naturalInquiries} from './natural-inquiry-corpus.mjs'

const drafts = allDrafts()
const seen = new Set(), out = []
for (const [, words] of naturalInquiries) {
  if (seen.has(words)) continue; seen.add(words)
  const r = composeQuestionCollection(words, drafts, 'draft-preview')
  out.push(`### ${words}`)
  if (r.status !== 'collection') { out.push(`Status: ${r.status}`, ''); continue }
  out.push(`Concept: **${r.concept.label}** · kind of thinking: ${r.kind}`, '')
  if (r.parent.answer) out.push(`*Answer for the parent:* ${r.parent.answer}`, '')
  if (r.parent.showFirst) out.push(`*Show first:* ${r.parent.showFirst}`, '')
  for (const q of r.questions) {
    out.push(`- ${q.start ? '**Start:** ' : ''}${q.prompt}${q.origin === 'composed' ? ' _(composed)_' : ''}`)
    for (const f of q.followUps) out.push(`  - ${f.when} → “${f.ask}”`)
  }
  if (r.parent.safetyNote) out.push('', `*Safety:* ${r.parent.safetyNote}`)
  out.push('')
}
console.log(out.join('\n'))
