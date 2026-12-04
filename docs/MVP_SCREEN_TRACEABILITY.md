# MVP screen traceability — initial code-backed mapping
Baseline: integration/mvp-consolidation-audit, src/main.tsx inspected 2026-12-03. IDs below are audit IDs, not canonical UX registry IDs. No new features authorized. All acceptance checks below require execution.
| ID | Route / surface | Existing implementation | Acceptance check |
|---|---|---|---|
| S01 | #today | App, MomentToNotice | optional noticing, resume question, recent discovery |
| S02 | #observe[/id] | ObservationForm, PhotoField | create/edit, attachment failure, persistence |
| S03 | #wonder[/id] | Form, makeQuestion | exact child words, optional intention/context, edit |
| S04 | #wonder collection | findWonders, recallUnderstanding, setWonderArchived | recall, archive/restore, empty result |
| S05 | #explore | App entry selection | choose observation/question, resume draft |
| S06 | #explore contextual | InquiryGuide | safety precedence, willingness, adaptive guidance, pause |
| S07 | contextual explanation | SubjectKnowledge | reviewed answer or explicit gap, depth choice |
| S08 | nested resource | InquiryGuide trail/openExperience/backExperience | one resource, back/reload, focus, parent mediation |
| S09 | feedback and follow-up | ExperienceFeedback, saveInquiry | notes persist, child-owned linked question |
| S10 | journal detail | UnderstandingTimeline | distinguish child/parent voice, revision and deletion |
| S11 | #library[/id] | App timeline, filters | reopen/edit, photos, empty states |
| S12 | legacy exploration | ExplorationForm | preserve existing drafts and notes |
| S13 | backup and recovery | downloadJournal, exportRaw | export, corrupted storage not overwritten; restore unsupported |
| S14 | navigation/error | readNavigation, App | unknown route, missing entry, focus, mobile layout |
## Gaps requiring scope reconciliation
No standalone onboarding/settings route identified in inspected route rendering; confirm canonical UX specification before implementing. Privacy copy and local storage exist; retention, consent, deletion and recovery requirements need verification. Printable practice, expression and curriculum panels require component-level inspection, not assumed complete. Existing Living Wonders UI already present in baseline; compare #19 at field/function level rather than merging blindly. No production civic content.
## Pilot acceptance protocol
Use synthetic fixtures first; test capture -> inquiry -> explanation -> nested resource -> follow-up -> journal -> recall, at 390 and 1280 px, keyboard and reload. Include GIC-001–007 and Sun/particle continuity. Record exact commit, commands, results and defects. Then private parent-mediated pilot with consent, minimal data, no child identifiers in issue reports, and clear withdrawal. Observe comprehension, friction, ability to pause, and return to curiosity; no child scores. Public release requires founder approval.
## Verification status
No push workflow returned for audit commit 35665a2d4735c3d57ca3ac21b502df9376dbe7ef. No integrated build or browser test execution established in this audit. Canonical scope and UX registry reconciliation, branch comparison and pilot execution remain open.
