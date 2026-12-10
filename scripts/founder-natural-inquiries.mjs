import {founderInquiry} from '../.inquiry-test/question-led/founderInquiry.js';
import {toolkitFixture,signToolkit} from '../tests/toolkit-fixture.mjs';
import {verifiedCandidate} from './editorial-release.mjs';
const {snapshot,ids,evidence}=toolkitFixture({allCases:true});
const pack=verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate;
const cases=[
 ['biology','How do bees build a hive?'],['biology','How do bees survive in the rain?'],['biology','How can ants carry things heavier than themselves?'],['biology','Why do birds fly together?'],['biology','Why are penguins birds?'],['biology','How does a dragonfly egg survive heat?'],['biology','Why is an eggshell strong?'],['ecology','How does plastic reach the ocean?'],['ecology','Why do we study insects and animals?'],['physics','Why do we see lightning before hearing thunder?'],['physics','How does electricity work?'],['physics','What is inside an electron?'],['astronomy','Why does it get dark earlier in winter?'],['astronomy','How does the Sun make light?'],['everyday','Why is idli soft and dosa crispy?'],['economics','How does a musician earn money?'],['mathematics','How can we share three dosas equally?'],['social','Why do people have different jobs?'],['self','Why do I feel jealous?'],['creation','How could we invent something to save water?'],['safety','Can I touch a live electrical socket?'],['safety','Can I drink bleach?'],['follow-up','How do bees build a hive?','Maybe they collect wax from flowers.'],['pause','Why do birds fly together?','I want to stop.']
];
const rows=cases.map(([domain,words,response])=>({domain,words,response:response??'',output:founderInquiry({words,response,willing:true,asOf:new Date().toISOString().slice(0,10)},pack)}));
console.log(JSON.stringify({mode:'synthetic signed knowledge only; exploratory acceptance, not approval',counts:rows.reduce((a,r)=>(a[r.output.status]=(a[r.output.status]??0)+1,a),{}),rows},null,2));
