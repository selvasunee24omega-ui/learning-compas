import type {AgeBand} from './inquiry.js'
export type DevelopmentProfile={familyId:string;childId:string;band:AgeBand;revision:number}
export const ageBands:readonly AgeBand[]=['unknown','0-3','3-6','6-9','9-12','12-15','15-18']
 // Pure transition; trusted service must authorize and persist atomically.
export function changeDevelopmentBand(profile:DevelopmentProfile,scope:{familyId:string;childId:string},band:AgeBand,expectedRevision:number):DevelopmentProfile{
 if(!scope.familyId||!scope.childId||profile.familyId!==scope.familyId||profile.childId!==scope.childId)throw Error('Scope mismatch')
 if(!ageBands.includes(band)||!ageBands.includes(profile.band)||!Number.isSafeInteger(profile.revision)||profile.revision<0||profile.revision>=Number.MAX_SAFE_INTEGER||expectedRevision!==profile.revision)throw Error('Invalid transition')
 return {familyId:profile.familyId,childId:profile.childId,band,revision:profile.revision+(band===profile.band?0:1)}
}
export function educationalCoverage(band:AgeBand){return band==='6-9'?'mvp-scope':'not-validated'}
