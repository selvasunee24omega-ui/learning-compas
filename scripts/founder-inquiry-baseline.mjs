// Local diagnostic only. No release promotion, persistence or synthetic signing.
// Run: npx tsc src/contextual-questions.ts src/encounter.ts --target ES2022 --module ESNext --outDir .inquiry-test --skipLibCheck --strict
// Then: node scripts/founder-inquiry-baseline.mjs "How do bees build a hive?" "Maybe they use wax"
import {composeEncounter} from '../.inquiry-test/encounter.js';
import {pilotPack} from '../.inquiry-test/pedagogy.js';
import {reviewedContextualQuestions} from '../.inquiry-test/contextual-questions.js';
const questions = ['How do bees build a hive?', 'Why do we study insects and animals?', 'What is inside an electron?', 'Why are idlis soft while dosas are crisp?', 'How does a musician earn money?', 'Why is the sky blue?', 'How does electricity work?', 'Why do I feel jealous?'];
function inspect(words,response='') {
 const context={words,moments:[],kind:'question'};
 const composed=composeEncounter(context,pilotPack);
 const latest=composeEncounter({...context,thinkTogether:{response}},pilotPack);
 const blocked=Boolean(composed.blocked||latest.blocked);
 return {words,response,packVersion:pilotPack.version,blocked,invitation:composed.invitation,matchedOfferings:composed.matches.map(m=>m.offering.id),inquiryQuestions:blocked?[]:reviewedContextualQuestions(words,response,composed.matches,pilotPack)};
}
const args=process.argv.slice(2);
console.log(JSON.stringify({mode:'bundled pilotPack fallback only; not authenticated release or browser acceptance',results:args.length?[inspect(args[0],args[1])]:questions.map(q=>inspect(q))},null,2));
