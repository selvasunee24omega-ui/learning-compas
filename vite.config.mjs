import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

export default defineConfig(async () => {
  const directory = process.env.COMPASS_TOOLKIT_RELEASE_DIR
  let pack = null
  if (directory) {
    const {verifyRollback} = await import('./scripts/editorial-release.mjs')
    const read = (name, encoding) => readFileSync(join(directory,name),encoding)
    const digest = process.env.COMPASS_TOOLKIT_RELEASE_SHA256
    if (!digest || !/^[a-f0-9]{64}$/.test(digest)) throw Error('A trusted toolkit release digest is required')
    const withdrawals = JSON.parse(readFileSync(process.env.COMPASS_TOOLKIT_WITHDRAWALS_FILE ?? '', 'utf8'))
    if (!Array.isArray(withdrawals) || withdrawals.some(id => typeof id !== 'string' || !id.trim())) {
      throw Error('A current trusted withdrawal list is required')
    }
    pack = verifyRollback(digest,read('candidate.json','utf8'),[
      read('snapshot.json'),read('review.json'),read('reviewer.pem'),read('signature.bin'),
      process.env.COMPASS_TRUSTED_REVIEWER_KEY_SHA256,
    ],new Set(withdrawals))
    if (!Array.isArray(pack.resources)) throw Error('Expected a verified toolkit release')
  }

  return {plugins:[{
    name:'compass-verified-toolkit',
    resolveId(id) { if (id === 'virtual:compass-toolkit') return '\0' + id },
    load(id) { if (id === '\0virtual:compass-toolkit') return 'export default ' + JSON.stringify(pack) },
  }]}
})
