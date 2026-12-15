// Held-out child questions written after the batch-2 question sets, not used to write them.
// Shows what a parent would get for questions the engine has no prepared set for. Diagnostics only.
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from './science-inquiry-probe.mjs'
export const unseen = ['Do plants sleep at night?','Why do dogs wag their tails?','Why do mosquitoes bite?','How do birds know where to fly in winter?',
  'Why is the sun hot?','Do fish sleep?','Why do we have two eyes?','How do ants find food?','Why does the sea have waves?','Where does the wind go?',
  'Why do some animals sleep in winter?','How do worms move without legs?','Why is fire hot?','Can trees talk to each other?','Why does my voice sound different on a recording?',
  'Why do cows eat grass?','How does a seed know which way is up?','Why do stars come out at night?','How do tortoises breathe in their shells?','Why do we get goosebumps?',
  'Why are some people taller than others?','How do clouds move?','Why does milk boil over?','Why do frogs croak?','How do spiders walk on the ceiling?',
  'Why does a mirror show things backwards?','What is a cloud made of?','Why do leaves change colour?','Is the moon a planet?','Why do owls stay awake at night?',
  'How does a phone know my voice?','Why do onions grow underground?','Why do birds sing in the morning?','How do bats see in the dark?','Why does ice float?',
  'Why do we need to drink water?','How do camels live in the desert?','Why do my fingers get wrinkly in water?','What is inside the Earth?','Why do elephants have trunks?']
if (import.meta.url === `file://${process.argv[1]}`) {
  const d = drafts()
  for (const w of unseen) {
    const r = composeQuestionCollection(w, d, 'draft-preview')
    const q = r.questions ?? []
    console.log(`\n# ${w} | ${r.status}${r.concept ? ' · ' + r.concept.label : ''}${r.onPhenomenon === false ? ' (related only)' : ''}${r.parent?.answer ? ' · answer' : ''}`)
    for (const x of q.slice(0, 4)) console.log(`   ${x.start ? '*' : '-'} ${x.prompt}${x.origin === 'authored' ? ' [A]' : ''}`)
  }
}
