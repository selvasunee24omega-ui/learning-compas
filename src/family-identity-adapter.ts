type VerifiedSubject={issuer:string;subject:string}
type Dependencies={verifyWithProvider:(token:string)=>Promise<VerifiedSubject|null>;findActiveAccount:(issuer:string,subject:string)=>Promise<string|null>}
// Server-side boundary only. Provider verification must validate signature, issuer,
// audience, expiry and applicable revocation policy. Never decode an unverified JWT.
export function createIdentityAdapter(deps:Dependencies,expectedIssuer:string){
 if(!expectedIssuer.trim())throw Error('Missing issuer')
 return async(token:string)=>{
  if(typeof token!=='string'||!token.trim())return null
  const identity=await deps.verifyWithProvider(token)
  if(!identity||identity.issuer!==expectedIssuer||typeof identity.subject!=='string'||!identity.subject.trim())return null
  const accountId=await deps.findActiveAccount(identity.issuer,identity.subject)
  return typeof accountId==='string'&&accountId.trim()?{accountId}:null
 }
}
