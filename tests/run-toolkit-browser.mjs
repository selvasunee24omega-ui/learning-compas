import {mkdirSync,mkdtempSync,writeFileSync,rmSync,readFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash,generateKeyPairSync,sign} from 'node:crypto'
import assert from 'node:assert/strict'
import {signToolkit,toolkitFixture} from './toolkit-fixture.mjs'
import {verifiedCandidate} from '../scripts/editorial-release.mjs'

const directory = mkdtempSync(join(tmpdir(),'compass-toolkit-fixture-'))
const outDir = join(directory,'dist')
const {snapshot,evidence,ids} = toolkitFixture({allCases:true})
const inputs = signToolkit(snapshot,ids,evidence)
const result = verifiedCandidate(...inputs)
try {
  const bundle = directory => readdirSync(join(directory,'assets')).filter(name=>name.endsWith('.js'))
    .map(name=>readFileSync(join(directory,'assets',name),'utf8')).join('')
  const defaultScript = bundle('dist')
  assert.ok(!defaultScript.includes('Sun Up, Sun Down') && !defaultScript.includes('Synthetic experiment') && !defaultScript.includes('Finding crude oil'))
  for (const [index,name] of ['snapshot.json','review.json','reviewer.pem','signature.bin'].entries()) {
    writeFileSync(join(directory,name),inputs[index])
  }
  writeFileSync(join(directory,'candidate.json'),result.body)
  const withdrawals = join(directory,'withdrawals.json')
  writeFileSync(withdrawals,'[]')
  const buildEnv = {...process.env,COMPASS_TOOLKIT_RELEASE_DIR:directory,
    COMPASS_TOOLKIT_WITHDRAWALS_FILE:withdrawals,COMPASS_TOOLKIT_RELEASE_SHA256:result.digest,
    COMPASS_TRUSTED_REVIEWER_KEY_SHA256:inputs[4]}
  const visualDir=join(directory,'visual-release')
  mkdirSync(join(visualDir,'visuals'),{recursive:true})
  const hash=b=>createHash('sha256').update(b).digest('hex')
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWZkAAAAASUVORK5CYII=','base64')
  const offering=result.candidate.offerings.find(o=>(o.resourceIds??[o.resourceId]).includes('synthetic:look'))
  assert.ok(offering,'Synthetic visual resource binding exists')
  const asset={id:'synthetic-visual',version:'1',resourceId:'synthetic:look',conceptId:offering.conceptId,kind:'diagram',path:'/visuals/test.png',sha256:hash(png),creator:'Synthetic fixture',source:'Synthetic fixture',rights:'original',attribution:'Synthetic fixture',alt:'Synthetic visual pixel',description:'Synthetic visual description',limitation:'Not educational content',status:'approved',accessibilityReviewed:true,withdrawn:false}
  const {privateKey,publicKey}=generateKeyPairSync('ed25519')
  const key=publicKey.export({type:'spki',format:'pem'})
  const manifest=Buffer.from(JSON.stringify({kind:'visual-v1',reviewer:'Synthetic reviewer',rationale:'Test only',assets:[asset]}))
  const {verifyVisualRelease}=await import('../scripts/visual-release.mjs')
  const visuals=await verifyVisualRelease({manifest,signature:sign(null,manifest,privateKey),key,trustedKeyDigest:hash(key),trustedManifestDigest:hash(manifest),withdrawals:[],pack:result.candidate,read:async()=>Uint8Array.from(png).buffer})
  assert.equal(visuals[0].id,asset.id)
  writeFileSync(join(visualDir,'manifest.json'),manifest)
  writeFileSync(join(visualDir,'reviewer.pem'),key)
  writeFileSync(join(visualDir,'signature.bin'),sign(null,manifest,privateKey))
  writeFileSync(join(visualDir,'visuals','test.png'),png)
  writeFileSync(join(visualDir,'withdrawals.json'),'[]')
  Object.assign(buildEnv,{COMPASS_VISUAL_RELEASE_DIR:visualDir,COMPASS_VISUAL_RELEASE_SHA256:hash(manifest),COMPASS_VISUAL_TRUSTED_REVIEWER_KEY_SHA256:hash(key),COMPASS_VISUAL_WITHDRAWALS_FILE:join(visualDir,'withdrawals.json')})
  assert.equal(visuals[0].dataUrl,'data:image/png;base64,'+png.toString('base64'))
  const buildArgs = ['node_modules/vite/bin/vite.js','build','--outDir',outDir]
  const run = (args,env) => spawnSync(process.execPath,args,{stdio:'inherit',env})
  const build = run(buildArgs,buildEnv)
  assert.equal(build.status,0, 'Signed fixture builds through the actual release wiring')
  const script = bundle(outDir)
  assert.ok(script.includes('Synthetic experiment'))
  assert.ok(script.includes('Synthetic visual pixel') && script.includes(png.toString('base64')))
  assert.ok(!script.includes('Synthetic test key') && !script.includes('Sun Up, Sun Down'))
  writeFileSync(withdrawals,'["synthetic:experiment"]')
  const withdrawn = spawnSync(process.execPath,buildArgs,{encoding:'utf8',env:buildEnv})
  assert.notEqual(withdrawn.status,0)
  assert.match(withdrawn.stderr,/withdrawn/)

  const browser = run(['node_modules/@playwright/test/cli.js','test','--grep','signed toolkit'],
    {...process.env,COMPASS_TEST_TOOLKIT_DIST:outDir})
  assert.equal(browser.status,0)
} finally { rmSync(directory,{recursive:true,force:true}) }
