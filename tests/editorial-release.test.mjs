import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash, generateKeyPairSync, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { verifiedCandidate, verifyRollback } from '../scripts/editorial-release.mjs'

const snapshot = readFileSync(new URL('../content/staging/math-v1.json', import.meta.url))
const source = JSON.parse(snapshot)
const offering = source.offerings.find(row => row.conceptId === 'math:N64')
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const {publicKey, privateKey} = generateKeyPairSync('ed25519')
const key = publicKey.export({format:'pem',type:'spki'})
const review = Buffer.from(JSON.stringify({snapshotSha256:hash(snapshot),reviewer:'Synthetic reviewer',
  rationale:'Test-only approval',approvedIds:[offering.conceptId, offering.id]}))
const signature = sign(null, review, privateKey)
const inputs = [snapshot,review,key,signature,hash(key)]

test('editorial candidate requires external trust and bytes signed for this exact source', () => {
  assert.throws(() => verifiedCandidate(...inputs.slice(0,4)), /not authorized/)
  assert.throws(() => verifiedCandidate(snapshot, Buffer.concat([review,Buffer.from(' ')]),key,signature,hash(key)), /signature/)
  assert.throws(() => verifiedCandidate(Buffer.concat([snapshot,Buffer.from(' ')]),review,key,signature,hash(key)), /bound/)
  assert.deepEqual(verifiedCandidate(...inputs).candidate.offerings.map(row => row.id), [offering.id])
})
test('offline rollback verifies signed artifact and checks current withdrawals', () => {
  const {digest,body} = verifiedCandidate(...inputs)
  assert.equal(verifyRollback(digest,body,inputs,new Set()).offerings[0].id,offering.id)
  assert.throws(() => verifyRollback(digest,body+' ',inputs,new Set()), /does not match/)
  assert.throws(() => verifyRollback(digest,body,inputs,new Set([offering.conceptId])), /withdrawn/)
})
