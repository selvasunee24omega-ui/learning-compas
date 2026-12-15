# Pedagogy

**Experience → Observe → Wonder → Explore → Understand → Create → Reflect**

The cycle can start with an everyday event, a familiar object, or a child’s question. Use it as a reference for choosing an invitation. Families can pause at any point, stay with one observation, or return another day.

| Stage | How to support it |
| --- | --- |
| Experience | Start with something the child can encounter through their senses. |
| Observe | Invite a description of what changed, stayed the same, or caught their attention. |
| Wonder | Keep the child’s words and let their question guide what happens next. |
| Explore | Ask what they already think, what they could try, and what to watch for. Offer a small trial with familiar materials. |
| Understand | Help the child describe what they found and connect it to something they actually observed. Leave room for uncertainty. |
| Create | Offer a sketch, a model, a story, or another way to express the discovery. |
| Reflect | Invite a quiet pause or a gentle question about what surprised them, how it felt, or what they wonder now. |

## Writing prompts

Start with an action the family can take. “Find a shadow near a window. Trace its edge, then look again later. What changed?” gives the child something to investigate. A prompt about an explanation can come later, once the child has evidence to work with.

Offer younger children one concrete invitation at a time and let an adult record their words. Children ready for more can make a prediction, compare two observations, or choose what to vary. Treat these as options guided by the child’s interest and readiness.

If AI is introduced, use it to suggest a next observation, a question, or a simple trial. Allow space for the child to answer first. Offer explanations when the family is ready and connect them to what the family observed.

## Choosing a thinking routine

Start with the child's own words. Match the most recent relevant response before falling back to the original question or noticing. The browser uses inspectable word patterns for changed thinking, multiple viewpoints, physical change, and questions about what happens. A close look is the default when those patterns do not match. The app explains its suggestion and lets the parent choose another routine. Each recorded or skipped invitation makes room for a different one.

| Situation | Approach |
| --- | --- |
| A detail catches the child's attention | See–Think–Wonder invites a fresh look and a thought or question. |
| The child wonders how something behaves | Notice–Predict–Investigate starts with watching what happens. |
| A change can be watched or tried | Predict–Observe–Explain asks for a guess and looks for evidence before inviting an explanation. |
| Several people may see something differently | Circle of Viewpoints invites the child to consider another perspective. |
| New evidence changes an idea | I Used to Think… Now I Think… makes space to describe what changed and why. |

See–Think–Wonder, Circle of Viewpoints, and I Used to Think… Now I Think… were developed by Project Zero, a research center at the Harvard Graduate School of Education. Learning Compass writes its own parent-facing invitations. Notice–Predict–Investigate and Predict–Observe–Explain are inquiry approaches used here and are not attributed to Project Zero. [See, Think, Wonder](https://pz.harvard.edu/resources/see-think-wonder) · [Circle of Viewpoints](https://pz.harvard.edu/resources/circle-of-viewpoints) · [I Used to Think… Now I Think…](https://pz.harvard.edu/resources/i-used-to-think-now-i-think)

## Encounter-led inquiry and GIC-001

Use a noticing or question in the family’s own words. The intervention can be listening, comparing, expression, direct explanation, or a pause. Expression can be offered before or after an observation or while a child is developing an idea. Parent guidance can suggest what to do if curiosity continues or fades.

GIC-001 uses a synthetic evening-sky observation. Invite one detail. Treat an idea about why the sunset moved as a hypothesis and give the parent access to source-backed subject knowledge when requested. Compare landmarks from a safe spot and avoid looking directly at the Sun. Listen, Read, Look and Online are optional requests. A missing reviewed recommendation should leave the family free to continue offline.

For GIC-001, “We could see the football players at six last month, and now it is dark by then” is sufficient to recognize a daylight comparison. A child may explore through a book, a painting, music, a short experiment, making, or a conversation. Ask what the family wants and can do here. Keep direct explanation and permission to stop available. Offer a longer project only after repeat interest or a specific request.

## Optional Think together

Open Think together when the child is receptive. Choose one move suited to what they actually said or noticed. An unexpected idea can invite clarification. A stated lack of knowledge, silence after an invitation, or an exhausted set of suitable moves can lead back to observation or a pause. Give a direct explanation when asked. A child can keep their first question, ask another, or leave the question open.

Use the [Project Zero thinking routines](https://pz.harvard.edu/thinking-routines) as references. The evidence move adapts What Makes You Say That? The question and exploration moves draw on Think–Puzzle–Explore. A reported change of mind can prompt reflection informed by I Used to Think… Now I Think…. A routine supplies an optional conversational move.

Review authored prompts for context, neutral framing, a single cognitive demand, familiar language, accessible evidence, emotional fit, and openness to surprising responses. The automated check flags compound or leading wording and excessive length. The remaining dimensions need human review for the specific age and encounter, including whether a plausible answer requires new facts.

## Living Thinking Practices v1.0

Flexible invitation families are Notice Anew, Trace Your Thought, Find Your Wonder, Imagine Possibilities, Make Connections, Look Beneath, Try and Discover, Through Other Eyes, Revisit Your Understanding, Listen Within, and Imagine, Make, Refine. Match a practice to the encounter and the child's readiness. Enjoying a piece of music, quietly observing, hearing an explanation, and stopping are valid without a named practice.

Resource guidance offers separate before, during, and after ideas. Parents can use any one or none. Words to try provide a meaning and a natural example, with no expectation that the child repeats them. Preserve the child's interpretation and uncertainty. A parent tapping Explored or Created something reports an activity only.

## Founder decision — 2026-12-09: inquiry questions supersede Living Thinking Practices
The eleven practice families are no longer a separate pedagogical or parent-facing framework. Their useful cognitive purposes belong in natural contextual inquiry questions. Legacy IDs remain solely for compatibility with existing draft records and tests until migration is verified; do not author new practice-labelled experiences. Questions remain optional, independently reviewed, concept-linked, and responsive to willingness. No forced sequence or learner scoring. Older routine references require IP review; do not reproduce third-party prompts. This supersedes earlier sections describing named practices as parent-facing guidance.

## Superseding founder clarification — 2026-12-09
Preserve Living Thinking Practices as active internal pedagogical architecture, including stable IDs and branches. Only separate parent-facing labels are retired. Translate relevant practices into contextual inquiry questions; verify coverage, do not delete internal selectors. Future Parent & Educator educational layer may explicitly teach the framework, subject to IP/publication review; no MVP expansion. This supersedes earlier migration-away language. No implementation change in this documentation commit.

## How the engine thinks with a child's question (founder direction, 14 Dec 2026)

The founder asked for questions that make the child think, for any question, not only those with prepared content. The engine now works like this.

1. **Hear the actual question.** It finds what the question is about (the subject: *plants*) and what puzzles the child (the phenomenon: *sleep at night*). "Do plants sleep at night?" is about plants sleeping, not about night.
2. **Stay on the phenomenon.** Knowledge is used only when it is about what puzzles the child. A nearby concept ("Day and night") becomes a *related idea*; its answer is not given as if it answered the question.
3. **Answer honestly.** With checked knowledge, the parent gets a short answer first. Without it, the parent is told plainly that there is no checked answer yet, and the questions help them think it through together and look it up afterwards.
4. **Think with the child's own words.** Questions repeat the child's subject and phenomenon where safe (never names, never I/you, never insults). The pattern follows the golden cases, chosen for the kind of question:
   - *why*: when have you noticed it → your own idea about why → how could we test your idea → what else does this → what if it did not → what might be happening that we cannot see (only with something to show);
   - *is it so?* (yes/no): your guess → what could we look for to tell → how could we watch → what else does this → what would be different → what made you wonder;
   - *how*: how do you think it happens → what have you noticed when → what happens first → what else → what if it could not;
   - *where/when*, *what is*, *what is inside*: an own idea first, then clues, how to find out, other possibilities.
5. **One starting question, follow-ups, permission to stop.** Every collection names one starting question and offers follow-ups for what the child might say; the parent gives the answer when asked and stops when the child wants.
6. **Curated sets are the quality bar.** Question sets written for common children's questions (66 draft sets) lead when they fit; built questions fill in everywhere else.

Feelings and questions about the child's own inner life are not answered with built questions; they need the founder's authored, reviewed approach.

## Think Together (founder go-ahead, 14 Dec 2026)

After the starting question, the parent writes what the child said, in their own words, and gets one next move. The purpose is to make the child's thinking visible to the child and the parent.

| The child… | Next move |
| --- | --- |
| shares an idea | What makes you think that? → If your idea is right, what would we see? → how could we check it → what else could explain it → a connection |
| notices something | What else do you notice? → What do you think caused that? → a connection |
| has a plan to find out | What do you think we will find? → try it together |
| changes their mind | What made you change your idea? → Which idea fits best now? |
| doesn't know | a noticing question, then: look closely together, or hear the answer |
| asks for the answer | the answer at once (or an honest "no checked answer yet"), then: What do you make of that? |
| asks a new question | a new wonder to follow now or keep for later |
| wants to stop, or after seven questions | stop gently; the thinking so far is kept |

No move repeats. The child's ideas, what they noticed and their new questions are shown back in the parent's words, with how an idea changed; nothing is interpreted or scored. Only the parent's paraphrase is used: no recording and no child voice (October 2026 decision).
