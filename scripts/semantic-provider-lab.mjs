// Explicit local experiment only. No child data, cloud calls, or automatic model downloads.
import {validateInterpretation} from './inquiry-interpretation-contract.mjs';
const model=process.env.LLC_LOCAL_MODEL;
if(!model){console.log('SKIPPED: set LLC_LOCAL_MODEL to an installed local model after license review');process.exit(0)}
const concepts=[{id:'fixture-hen-egg',description:'Hen eggshell structure and mechanical strength'},{id:'fixture-dragonfly-egg',description:'Dragonfly egg development and environmental conditions'}];
const cases=[{question:'How does a dragonfly egg survive heat?',expected:'fixture-dragonfly-egg'},{question:'Why is a chicken eggshell strong?',expected:'fixture-hen-egg'},{question:'What is inside an electron?',expected:null}];
for(const c of cases){
 const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(120000),body:JSON.stringify({model,stream:false,format:'json',options:{temperature:0,num_predict:300},messages:[{role:'system',content:'Match the synthetic question to supplied concepts only. Return JSON with status resolved, ambiguous or unknown, conceptIds array, and grounding string. Unknown when unsupported. Do not answer the question.'},{role:'user',content:JSON.stringify({question:c.question,concepts})}]})});
 if(!response.ok)throw Error('Local inference failed: '+response.status);
 const data=await response.json();
 let proposal;try{proposal=JSON.parse(data.message.content)}catch{proposal=null}
 const result=validateInterpretation(proposal,new Set(concepts.map(x=>x.id)));
 const pass=c.expected?result.status==='candidate'&&result.conceptIds.length===1&&result.conceptIds[0]===c.expected:result.status==='unknown';
 console.log(JSON.stringify({model,question:c.question,expected:c.expected,result,pass}));
 if(!pass)process.exitCode=1;
}
