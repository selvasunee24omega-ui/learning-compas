# Central third-party dependency, licensing and intellectual property register
Status: initial inventory, not legal clearance. 2026-12-04.
Canonical technical register on draft PR30; Notion governance mirror. Scope: entire LLC, including future components.
## Initial inventory
| ID | Component | Declared version / source | License evidence / status | Owner role |
|---|---|---|---|---|
| TP001 | React | ^19.1.0 | exact lock and license audit pending | Engineering |
| TP002 | React DOM | ^19.1.0 | pending | Engineering |
| TP003 | @types/react | ^19.1.0 | pending | Engineering |
| TP004 | @types/react-dom | ^19.1.0 | pending | Engineering |
| TP005 | @vitejs/plugin-react | ^4.5.0 | pending | Engineering |
| TP006 | lucide-react | ^0.511.0 | pending | Engineering |
| TP007 | TypeScript | ^5.8.3 | pending | Engineering |
| TP008 | Vite | ^6.3.5 | pending | Engineering |
| TP009 | @playwright/test | 1.56.1 | pending | Engineering |
| TP010 | all-MiniLM-L6-v2 | Hugging Face sentence-transformers | Apache-2.0 published; candidate only | AI/ML |
| TP011 | multilingual-e5-small | Hugging Face intfloat | MIT published; candidate only | AI/ML |
| TP012 | Transitive npm packages and build/browser tools | package-lock and CI | inventory pending | Engineering |
| TP013 | Educational frameworks, books, curricula, music, images, fonts and resources | content catalogue and source registers | item-level inventory pending | Editorial |
| TP014 | External APIs, hosting and SaaS | actual integrations to reconcile | terms and data processing review pending | Engineering/Governance |
| TP015 | Training/evaluation datasets and model artifacts | research manifests | rights and provenance review pending | AI/ML/Governance |
## Required fields for every individual asset
Stable ID; category; name; supplier; source URL; exact version/hash; direct/transitive; use location; license text/evidence; commercial/modify/redistribute rights; notices; costs; data access and retention; security; owner; replacement; review date; status; approval evidence. Distinguish original LLC IP, third-party licensed material, link-only material, and unknown rights. Original IP ownership and contributor agreements require separate verification.
## Gates
Discovery -> evidence collected -> rights/security/privacy review -> research eligible -> production approved or rejected. Unknown/noncommercial rights block commercial adoption. Link-only does not authorize copying. Copyleft/custom terms case-specific review. No silent upgrades; reassess on version or terms change. Record notices and SBOM at release; block unresolved production dependencies. No private child data for model training by default. No paid service commitment without approval. Founder strategy: Option A permissive pretrained MVP; Option B future rights-cleared fine-tuning. See research/semantic/ADR_THIRD_PARTY_MODEL_STRATEGY.md.
## Handover and backlog
Engineering: lockfile SBOM and license evidence; AI/ML: model revision and data provenance; editorial: asset-level rights audit; governance: privacy/contracts/legal approval and original IP register. Link from onboarding and release checklist. Current register covers nine direct npm declarations verified from package.json, two model candidates and four inventory categories; not complete transitive or content audit. No automated release enforcement yet. Role owners proposed, individuals unassigned.

## 2026-12-06 lockfile reconciliation (TP001–TP009, TP012)
Inspected lockfile blob `3d538bcef44d2c15f051f23a33706954f5b9dd06` on both integration/mvp-consolidation-audit and docs/part-b-rag. 124 non-root entries: MIT 111, ISC 6, Apache-2.0 5, BSD-3-Clause 1, CC-BY-4.0 1; zero missing license metadata. Direct locked versions: React and React DOM 19.3.1; both React type packages 19.3.0; Vite React plugin 4.7.0; Vite 6.4.6; TypeScript 5.9.3; Lucide React 0.511.0; Playwright Test 1.56.1. CC-BY-4.0 entry: caniuse-lite 1.0.30001826. Metadata inventory complete for this snapshot only; actual license texts, notices, distribution applicability and security remain pending. No production clearance. TP010–TP011 remain research candidates; English-only MVP, MiniLM-first experiment proposed, multilingual candidate deferred pending separate scope decision. No model artifact or corpus rights clearance.
