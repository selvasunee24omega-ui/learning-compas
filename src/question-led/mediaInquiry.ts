export type MediaIntent = 'source'|'evidence'|'assumption'|'perspective'|'persuasion'|'numbers'|'reflection'|'revision'
const prompts: Record<MediaIntent,string> = {
 source:'Where did this information first come from?',
 evidence:'What could we check to find out whether this is true?',
 assumption:'What are we taking for granted here?',
 perspective:'What might someone with a different experience notice?',
 persuasion:'What might the person sharing this want us to do?',
 numbers:'What are these numbers counting?',
 reflection:'Would you like to notice how hearing this made you feel?',
 revision:'What new information might change our understanding?'
}
// Explicit parent-selected intent, not political profiling or inferred inner state.
export function mediaInvitation(intent: MediaIntent, willing: boolean, safetyHold: boolean, used: readonly MediaIntent[] = []) {
 if(safetyHold || !willing || used.includes(intent) || !Object.hasOwn(prompts,intent)) return null
 return {id:intent,prompt:prompts[intent],optional:true as const}
}
