export type RecalledMoment={id:string;questionId:string;words:string;voice:'child'|'parent';kind:string}
export function confirmedContinuity(input:{moments:readonly RecalledMoment[];selectedIds:readonly string[];parentConfirmed:boolean;willing:boolean}){
 if(!input.parentConfirmed||!input.willing)return []
 const selected=new Set(input.selectedIds)
 return input.moments.filter(m=>selected.has(m.id)&&m.words.trim()).map(m=>({id:m.id,questionId:m.questionId,words:m.words,voice:m.voice,kind:m.kind,status:'historical-context' as const}))
}
