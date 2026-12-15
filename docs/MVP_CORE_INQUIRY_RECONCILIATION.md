# Core inquiry UX reconciliation — 2026-12-04

Baseline: verified journal run 105; implementation inspection of main.tsx and experience-shell.tsx. All statuses below are partial until acceptance evidence is linked.

| Canonical ID | Existing implementation | Remaining acceptance |
|---|---|---|
| C01 | InquiryGuide, ExperienceShell | focal invitation, mobile and parent usability |
| C02 | Guide me, contextual guidance and phase selector | decline and unexpected response |
| C03 | For you, ReviewedResourceKnowledge | source and model limitations |
| C04 | Words, vocabulary fallback | contextual availability |
| C05 | Explore, nested resources, living books | exact return and missing resource |
| C06 | Learning connections, optional curriculum | no implied mastery |
| C07 | Remember, ExperienceFeedback | optional save and voice separation |
| C08 | Follow a new wonder, per-resource wonderNotes | independent branch and interruption |
| C09 | openExperience/backExperience, history trail | focus, scroll and reload |
| C10 | SubjectKnowledge direct/explore/pause choice | explicit request, safety and unavailable knowledge |
| C11 | pause choice and session draft | resume and no mandatory completion |

Priority: verify existing direct explanation and pause behavior, then branch navigation and independent drafts. Do not create duplicate screens. Signed fixture tests are not production content approval. No scope expansion or release.

## Founder clarification — core release gate
Contextual follow-up inquiry questions are an existing foundational requirement, not a future feature or scope addition. C02/C01 and adaptive thinking must offer parents a small optional set of encounter-specific questions that gently deepen thinking, with one suggested starting point and alternatives. Ground prompts in the child's actual words, hypotheses, prior responses and available reviewed knowledge; adapt after new responses. Avoid generic questionnaires, leading answers, compulsory sequences, invented child beliefs and pressure. Respect direct explanation, pause and safety. Verify across dragonfly egg/heat/water loss, Sun/atoms, everyday mathematics and social/perspective inquiries; include unexpected responses, missing knowledge, and decline. Existing single invitation and generic thinking routines alone do not satisfy this gate. Trace engine, UI and tests before marking complete; no pilot acceptance without evidence.
