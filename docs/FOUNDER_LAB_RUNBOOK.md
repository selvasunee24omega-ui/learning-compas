# Founder Inquiry Lab — local runbook

Experimental audit branch only; no production deployment or editorial approval.

From a checkout of `audit/founder-inquiry-lab`, with Node 22:

```sh
npm ci
npm run compile:content
npx tsc src/contextual-questions.ts src/question-led/reviewedConcept.ts src/question-led/conceptualComposer.ts src/question-led/relationshipComposer.ts src/question-led/graphInquiry.ts src/question-led/founderInquiry.ts --target ES2022 --module ESNext --outDir .inquiry-test --skipLibCheck --strict
node scripts/founder-inquiry-http.mjs
```

Open http://127.0.0.1:4179 on the same computer. Ctrl+C stops the server. Do not expose the port publicly or enter identifying child information. The browser uses the draft baseline; gaps are expected. For synthetic signed controls use `node scripts/founder-signed-controls.mjs` after compilation. Synthetic fixtures are not editorial approval.

## Acceptance gates

- Resource recovery, bounded conceptual and relationship composition, graph adapter and unified entry point passed isolated synthetic tests. Question quality remains insufficient.
- Browser HTTP smoke verification is tracked by the Founder inquiry baseline workflow; real browser accessibility and usability remain pending.
- Responsive composition, open-world retrieval, authenticated matrix release, founder review, private mobile access and parent-facing integration remain pending.
- Preserve all 11 internal thinking practices. Parent selects optional resources; no compulsory sequence.
- Jira/Notion reconciliation remains outstanding. No production merge or deployment.
