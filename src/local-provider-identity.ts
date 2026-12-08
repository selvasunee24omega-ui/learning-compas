// Server-side local development adapter. No hosted provider or browser credentials.
export function localProviderIdentity(origin:string, publicKey:string, request:typeof fetch=fetch){
 const url=new URL(origin)
 if(url.protocol!=='http:'||!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Local provider only')
 if(!publicKey.trim())throw Error('Missing local public key')
 const issuer=url.origin+'/auth/v1'
 return {issuer,verifyWithProvider:async(token:string)=>{
  if(typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))return null
  try{
   const response=await request(issuer+'/user',{method:'GET',headers:{apikey:publicKey,Authorization:'Bearer '+token},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)})
   if(!response.ok)return null
   const user=await response.json()
   if(!user||typeof user.id!=='string'||!user.id.trim()||user.is_anonymous===true)return null
   return {issuer,subject:user.id}
  }catch{return null}
 }}
}
