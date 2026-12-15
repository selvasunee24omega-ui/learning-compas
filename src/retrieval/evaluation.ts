export type BenchmarkCase={id:string;question:string;band:string;relevant:readonly string[]}
export function evaluate(cases:readonly BenchmarkCase[],retrieve:(c:BenchmarkCase)=>readonly string[],k=5){
 if(!Number.isInteger(k)||k<1||!cases.length)throw Error('Invalid evaluation configuration')
 let precision=0,recall=0,rr=0,answerable=0,negative=0,correctAbstention=0,falseAbstention=0
 const rows=cases.map(c=>{
  const ids=[...new Set(retrieve(c))].slice(0,k),truth=new Set(c.relevant)
  const hits=ids.filter(id=>truth.has(id)).length,first=ids.findIndex(id=>truth.has(id))
  if(truth.size){answerable++;precision+=hits/k;recall+=hits/truth.size;rr+=first<0?0:1/(first+1);if(!ids.length)falseAbstention++}
  else{negative++;if(!ids.length)correctAbstention++}
  return {id:c.id,ids,hits,expected:[...truth]}
 })
 return {k,cases:cases.length,answerable,negative,precisionAtK:answerable?precision/answerable:null,recallAtK:answerable?recall/answerable:null,mrr:answerable?rr/answerable:null,negativeAbstentionRate:negative?correctAbstention/negative:null,falseAbstentionRate:answerable?falseAbstention/answerable:null,rows}
}
