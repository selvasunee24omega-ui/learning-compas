// Original parent-facing invitations. No child evidence is generated here.
export type NoticeLens = 'nearby' | 'sound' | 'change' | 'pattern' | 'art' | 'social' | 'inner'
export const noticingInvitations = [
 {id:'notice-nearby',lens:'nearby',prompt:'Look at a familiar object together. Give yourselves time to notice a detail.',reason:'Familiar things can reveal something new.'},
 {id:'notice-sound',lens:'sound',prompt:'Listen together to the ordinary sounds around you.',reason:'Listening can deepen attention without requiring an answer.'},
 {id:'notice-change',lens:'change',prompt:'Look again at a familiar plant from a safe place. Notice what is different today.',reason:'Returning to a familiar place makes change visible.'},
 {id:'notice-pattern',lens:'pattern',prompt:'Look for a repeating shape in a kolam, fabric or floor pattern.',reason:'Everyday designs invite mathematical noticing.'},
 {id:'notice-art',lens:'art',prompt:'Spend a little time looking at a picture together, without explaining it.',reason:'Art invites attention and appreciation.'},
 {id:'notice-social',lens:'social',prompt:'Notice a small act of helpfulness in your everyday life together.',reason:'Shared attention can make kindness visible without judging anyone.'},
 {id:'notice-inner',lens:'inner',prompt:'Ask if your child would like a quiet moment to notice how they feel. If they decline or keep playing, let them. Nothing needs to be shared or saved.',reason:'Inner awareness is voluntary and private.'},
] as const
// Parent permission to offer only; never evidence of child assent.
export function selectNoticing(lens:NoticeLens='nearby', skipped:readonly string[]=[], allowInnerOffer=false) {
 const eligible=noticingInvitations.filter(item=>!skipped.includes(item.id) && (item.lens!=='inner'||allowInnerOffer))
 return eligible.find(item=>item.lens===lens) ?? eligible.find(item=>item.lens==='nearby') ?? eligible.find(item=>item.lens!=='inner') ?? null
}
