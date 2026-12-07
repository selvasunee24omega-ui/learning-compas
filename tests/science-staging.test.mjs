import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stageScience} from "../scripts/stage-science.mjs";
const load = name => JSON.parse(readFileSync(new URL("../content/source/"+name,import.meta.url),"utf8"));
const packs=()=>["science-atlas-draft.json","science-life-ecology-definition-candidates.json","science-life-ecology-crosswalk-draft.json"].map(load);
test("137 unique draft records; no runtime eligibility",()=>{const rows=stageScience(...packs());assert.equal(rows.length,137);assert.equal(new Set(rows.map(x=>x.sourceId)).size,137);assert.ok(rows.every(x=>x.status==="draft"&&!x.runtimeEligible));assert.equal(rows.filter(x=>x.identityStatus==="unresolved").length,28);});
for(const [name,mutate] of [
["approved input",p=>p[0].records[0].status="approved"],
["duplicate ID",p=>p[0].records.push(p[0].records[0])],
["missing provenance",p=>delete p[0].records[0].sourceRow],
["missing crosswalk",p=>p[2].references.pop()],
["resolved candidate",p=>p[1].records[0].identityStatus="resolved"],
["unknown schema",p=>p[0].schemaVersion=2],
["unmatched crosswalk",p=>p[1].records.pop()]
])test("reject "+name,()=>{const p=packs();mutate(p);assert.throws(()=>stageScience(...p));});
test("deterministic ordering",()=>{const p=packs(),a=stageScience(...p);p[0].records.reverse();p[1].records.reverse();assert.deepEqual(stageScience(...p),a);});
