import {mkdtempSync,writeFileSync,rmSync,readFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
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
  const buildArgs = ['node_modules/vite/bin/vite.js','build','--outDir',outDir]
  const run = (args,env) => spawnSync(process.execPath,args,{stdio:'inherit',env})
  const build = run(buildArgs,buildEnv)
  assert.equal(build.status,0, 'Signed fixture builds through the actual release wiring')
  const script = bundle(outDir)
  assert.ok(script.includes('Synthetic experiment'))
  assert.ok(!script.includes('Synthetic test key') && !script.includes('Sun Up, Sun Down'))
  writeFileSync(withdrawals,'["synthetic:experiment"]')
  const withdrawn = spawnSync(process.execPath,buildArgs,{encoding:'utf8',env:buildEnv})
  assert.notEqual(withdrawn.status,0)
  assert.match(withdrawn.stderr,/withdrawn/)

  const browser = run(['node_modules/@playwright/test/cli.js','test','--grep','signed toolkit'],
    {...process.env,COMPASS_TEST_TOOLKIT_DIST:outDir})
  assert.equal(browser.status,0)
} finally { rmSync(directory,{recursive:true,force:true}) }
