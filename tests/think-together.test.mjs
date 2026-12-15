// Think Together (founder go-ahead, 14 Dec 2026): one next move from the parent's paraphrase of the child's reply.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readReply, startThinking, nextMove, thinkingTrace} from '../.inquiry-test/question-led/thinkTogether.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const d = drafts()
const begin = words => startThinking(words, d, 'draft-preview').state
const say = (s, ...replies) => { let n; for (const r of replies) ({state: s, next: n} = nextMove(s, r, d)); return {s, n} }

test('replies are read from the words, not the child', () => {
  const cases = {
    'She thinks they close their eyes like us': 'idea', 'Because the flowers close at night': 'idea',
    'She saw the leaves were folded': 'observation', 'We could look at them with a torch': 'plan',
    'Actually maybe they are resting': 'changed', "She doesn't know": 'dont-know', '': 'dont-know',
    'Can you just tell me?': 'answer', 'She wants the answer': 'answer', 'She wants to stop': 'stop', 'He is tired': 'stop',
    'Why is it orange then?': 'question', 'yes': 'yes-no', 'hmm': 'unclear', 'Can I touch the socket?': 'unsafe',
  }
  for (const [reply, kind] of Object.entries(cases)) assert.equal(readReply(reply), kind, reply)
})

test('an idea is met with reasons, then a way to check; no move repeats', () => {
  const {s, n} = say(begin('Do plants sleep at night?'), 'She thinks they close their eyes like us')
  assert.equal(n.prompt, 'What makes you think that?')
  const second = nextMove(s, 'Because the flowers close at night', d)
  assert.equal(second.next.prompt, 'If your idea is right, what would we see?')
  const prompts = second.state.turns.map(t => t.asked)
  assert.equal(new Set(prompts).size, prompts.length)
})

test('asking for the answer gets it at once; stopping ends; danger goes to safety', () => {
  assert.equal(say(begin('How can ants carry things heavier than themselves?'), 'Can you just tell me?').n.kind, 'answer')
  assert.match(say(begin('How can ants carry things heavier than themselves?'), 'Can you just tell me?').n.answer, /strong for their size/)
  const stopped = say(begin('Why is the sky blue?'), 'She wants to stop')
  assert.equal(stopped.n.kind, 'pause'); assert.equal(stopped.s.ended, true)
  assert.equal(say(begin('How does electricity work?'), 'Can I touch the socket?').n.kind, 'safety')
})

test('without a checked answer, the parent is told so honestly', () => {
  const n = say(begin('Do fish sleep?'), 'Just tell me the answer').n
  assert.equal(n.kind, 'answer'); assert.equal(n.answer, undefined); assert.match(n.note, /no checked answer/)
})

test('not knowing leads to looking together or the answer, never pressure', () => {
  const {s, n} = say(begin('Why is the sky blue?'), "She doesn't know")
  assert.match(n.prompt, /look closely together, or would you like me to tell you/)
  assert.equal(nextMove(s, "She still doesn't know", d).next.kind, 'answer')
})

test('a new question from the child is a new wonder to follow', () => {
  const n = say(begin('Why is the sky blue?'), 'Why is it orange in the evening?').n
  assert.equal(n.kind, 'new-wonder'); assert.ok(n.start)
  assert.doesNotMatch(n.start, /\bit orange\b/)
})

test('the thinking trace keeps the child’s ideas in the parent’s words and shows a change', () => {
  const {s} = say(begin('Do plants sleep at night?'), 'She thinks they close their eyes like us', 'Actually maybe they are just resting')
  const t = thinkingTrace(s)
  assert.deepEqual(t.ideas, ['She thinks they close their eyes like us', 'Actually maybe they are just resting'])
  assert.match(t.changed, /First idea/)
})

test('a conversation always ends gently: at most seven questions', () => {
  let s = begin('Why do cats purr?'), n
  for (let i = 0; i < 12 && !s.ended; i++) ({state: s, next: n} = nextMove(s, 'I think it is happy ' + i, d))
  assert.ok(s.ended); assert.equal(n.kind, 'rest')
  assert.ok(s.turns.filter(t => !['answer','new-wonder'].includes(t.move)).length <= 7)
})
