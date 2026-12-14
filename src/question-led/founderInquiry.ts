import type {Pack} from '../pedagogy.js'
import {composeEncounter} from '../encounter.js'
import {reviewedResourceQuestions,reviewedContextualQuestions} from '../contextual-questions.js'
import {composeConceptualQuestions} from './conceptualComposer.js'
import {composeRelationshipQuestions,type InquiryRelationship} from './relationshipComposer.js'
import {graphInquiry} from './graphInquiry.js'
import {composeQuestionCollection,packConcepts} from './questionCollection.js'
import type {ReviewedEdge} from '../retrieval/graph.js'
// Isolated founder diagnostics only. Caller must authenticate all released inputs.
export function founderInquiry(input:{words:string;response?:string;willing:boolean;resourceId?:string;asOf:string},pack:Pack,relationships:readonly InquiryRelationship[]=[],edges:readonly ReviewedEdge[]=[]){
 const response=input.response??''
 const context={words:input.words,moments:[],kind:'question' as const}
 const initial=composeEncounter(context,pack)
 const latest=composeEncounter({...context,thinkTogether:{response}},pack)
 const empty={conceptual:[],relationships:[],connections:[],resource:[],reviewed:[]}
 if(initial.blocked||latest.blocked)return {status:'safety' as const,...empty}
 if(!input.willing||/\b(want to stop|stop now|not interested|leave me alone)\b/i.test(response))return {status:'pause' as const,...empty}
 if(response.trim())return {status:'follow-up-unvalidated' as const,...empty}
 const conceptual=composeConceptualQuestions(input.words,'',pack)
 const related=composeRelationshipQuestions(input.words,pack,relationships,true)
 const connections=graphInquiry(input.words,pack,edges,true,input.asOf)
 const resource=input.resourceId?reviewedResourceQuestions(initial.matches,pack,input.resourceId):[]
 const reviewed=reviewedContextualQuestions(input.words,'',initial.matches,pack)
 // MVP question collection (founder scope decision, 10 Dec 2026): released records only on this path.
 const collection=composeQuestionCollection(input.words,packConcepts(pack),'released')
 return {status:initial.matches.length||collection.status==='collection'?'candidate' as const:'gap' as const,conceptual,relationships:related,connections,resource,reviewed,collection}
}
