import {founderInquiry} from '../.inquiry-test/question-led/founderInquiry.js';
import {toolkitFixture,signToolkit} from '../tests/toolkit-fixture.mjs';
import {verifiedCandidate} from './editorial-release.mjs';
import {naturalInquiries} from './natural-inquiry-corpus.mjs';
const {snapshot,ids,evidence}=toolkitFixture({allCases:true});
const pack=verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate;
const cases=naturalInquiries;
const rows=cases.map(([domain,words,response])=>({domain,words,response:response??'',output:founderInquiry({words,response,willing:true,asOf:new Date().toISOString().slice(0,10)},pack)}));
console.log(JSON.stringify({mode:'synthetic signed knowledge only; exploratory acceptance, not approval',counts:rows.reduce((a,r)=>(a[r.output.status]=(a[r.output.status]??0)+1,a),{}),rows},null,2));
