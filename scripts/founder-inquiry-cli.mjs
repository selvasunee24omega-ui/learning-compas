import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {founderInquiry} from '../.inquiry-test/question-led/founderInquiry.js';
import {pilotPack} from '../.inquiry-test/pedagogy.js';
import {toolkitFixture,signToolkit} from '../tests/toolkit-fixture.mjs';
import {verifiedCandidate} from './editorial-release.mjs';
const synthetic=process.argv.includes('--synthetic');
const pack=synthetic?(()=>{const {snapshot,ids,evidence}=toolkitFixture({allCases:true});return verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate})():pilotPack;
const rl=createInterface({input:stdin,output:stdout});
console.log('Founder Inquiry Lab — local diagnostics only. '+(synthetic?'Synthetic signed fixtures, not approved content.':'Draft baseline; no approved content.'));
try{
 while(true){
  const words=(await rl.question('Child question (blank to exit): ')).trim();
  if(!words)break;
  const response=await rl.question('Optional child response: ');
  const resourceId=(await rl.question('Optional selected resource ID: ')).trim()||undefined;
  console.log(JSON.stringify(founderInquiry({words,response,resourceId,willing:true,asOf:new Date().toISOString().slice(0,10)},pack),null,2));
 }
}finally{rl.close()}
