import { validClaim } from './epistemicIntegrity.js'
import type { Claim } from './epistemicIntegrity.js'

export type CivicClaim = Claim & {
  civic: {
    role: 'verified-fact' | 'attributed-position' | 'stated-objective' | 'prediction' | 'allegation' | 'ethical-question' | 'unresolved'
    jurisdiction: string
    publishedOn: string
    verifiedOn: string
    reviewBy: string
    sourceType: 'primary' | 'secondary'
    legislativeStatus?: 'proposal' | 'passed-one-house' | 'passed-legislature' | 'enacted' | 'in-force' | 'withdrawn'
    attribution?: string
  }
}
const roles = ['verified-fact','attributed-position','stated-objective','prediction','allegation','ethical-question','unresolved']
const statuses = ['proposal','passed-one-house','passed-legislature','enacted','in-force','withdrawn']
const nonempty = (v: unknown): v is string => typeof v === 'string' && !!v.trim()
function day(v: unknown): v is string {
  if(typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(v + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === v
}
// Structural and freshness gate only; does not verify sources or grant editorial approval.
export function validCivicClaim(value: unknown, asOf: string): value is CivicClaim {
  if(!validClaim(value) || !day(asOf)) return false
  const c = (value as CivicClaim).civic
  if(!c || !roles.includes(c.role) || !nonempty(c.jurisdiction) ||
    !day(c.publishedOn) || !day(c.verifiedOn) || !day(c.reviewBy) ||
    c.publishedOn > c.verifiedOn || c.verifiedOn > asOf || asOf > c.reviewBy ||
    !['primary','secondary'].includes(c.sourceType)) return false
  if(c.legislativeStatus !== undefined && !statuses.includes(c.legislativeStatus)) return false
  if(['attributed-position','stated-objective','prediction','allegation'].includes(c.role) && !nonempty(c.attribution)) return false
  if(c.role === 'verified-fact' && value.kind !== 'fact') return false
  if(c.role !== 'verified-fact' && value.kind === 'fact') return false
  if(['prediction','allegation','unresolved'].includes(c.role) && !nonempty(value.limitation)) return false
  return true
}
