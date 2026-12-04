// Reviewed-style authored candidates, pending editorial acceptance. Never infer a child's belief.
export type ContextualQuestion={prompt:string;purpose:string}
const topics=[
 {match:/\bdragonfl(?:y|ies)\b/i,focus:/\b(egg|eggs|summer|heat|water|layers?)\b/i,questions:[
 {prompt:'What might happen to the water inside an egg on a hot day?',purpose:'Mechanism'},
 {prompt:'What might help an egg keep its water?',purpose:'Possibilities'},
 {prompt:'How could we find out what surrounds a dragonfly egg?',purpose:'Evidence'}]},
 {match:/\b(hydrogen|helium|fusion|atoms?)\b/i,focus:/\b(hydrogen|helium|fusion|atoms?)\b/i,questions:[
 {prompt:'What would you look for in a model of a hydrogen atom?',purpose:'Observation'},
 {prompt:'How might we compare hydrogen and helium nuclei?',purpose:'Comparison'},
 {prompt:'What could a model leave out about what happens inside the Sun?',purpose:'Model limits'}]},
 {match:/\b(dosas?|chapatis?|pieces?|portions?)\b/i,focus:/\b(share|sharing|equal|divide|each)\b/i,questions:[
 {prompt:'How could we arrange the portions so everyone gets the same amount?',purpose:'Problem solving'},
 {prompt:'How could we check whether the portions are equal?',purpose:'Evidence'},
 {prompt:'What other way could we share the food?',purpose:'Alternatives'}]},
 {match:/\b(fair|unfair|fairness|left out|taking turns)\b/i,focus:/\b(fair|unfair|fairness|left out|taking turns)\b/i,questions:[
 {prompt:'What might each person want in this situation?',purpose:'Perspective'},
 {prompt:'What different ways could the people decide together?',purpose:'Alternatives'},
 {prompt:'How could we find out what each person thinks is fair?',purpose:'Evidence'}]}
] as const
export function contextualQuestions(words:string,response:string):readonly ContextualQuestion[]{
 const reply=response.trim()
 if(/\b(stop|too tired|not now|don't know|not sure|please tell|just tell|explain to me|tell me|want the answer)\b/i.test(reply))return []
 // Prioritize the actual layer hypothesis rather than merely reordering generic candidates.
 if(/\bdragonfl(?:y|ies)\b/i.test(words)&&/\blayers?\b/i.test(reply))return [
  {prompt:'How could we find out how many layers a dragonfly egg has?',purpose:'Evidence'},
  {prompt:'What do you think those layers might do?',purpose:'Mechanism'},
  {prompt:'What might we see if we could look closely at the egg?',purpose:'Prediction'}
 ]
 const topic=topics.find(t=>t.match.test(words)&&t.focus.test(words))
 if(!topic)return []
 // An unrelated reply is a reason to listen, not to continue the authored path.
 if(reply&&!topic.focus.test(reply)&&!topic.match.test(reply))return []
 if(reply&&/\b(i think|maybe|perhaps|because)\b/i.test(reply))return [...topic.questions.filter(q=>q.purpose==='Evidence'),...topic.questions.filter(q=>q.purpose!=='Evidence')]
 return topic.questions
}
