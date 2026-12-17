// Cards for the games: a drafted pile per game, drawn without repeats, and fresh ones written on request
// (founder, 16 Dec 2026). Fresh cards use the page's Claude like live-wonder.ts: founder preview only, only when
// the parent asks, labelled not reviewed, and nothing about the child is sent. Kept on this device.
import { claudeSample } from './live-wonder'
import type { Game, GameCard } from './pbl'

const STORE = 'llc.gameCards'
const all = (): Record<string, GameCard[]> => { try { return JSON.parse(localStorage.getItem(STORE) ?? '{}') } catch { return {} } }
export const freshCards = (id: string): GameCard[] => { const list = all()[id]; return Array.isArray(list) ? list : [] }
export const cardKey = (c: GameCard) => (c.t + '|' + (c.list ?? []).join(',')).toLowerCase()

const shape: Record<Game['deck'], string> = {
  secret: '{"t": "a familiar object", "list": ["exactly three obvious words the describer may not say"]}',
  four: '{"t": "", "list": ["exactly four familiar things, one or two words each, where every one could be the odd one out"]}',
  reveal: '{"t": "the line on the card", "more": "the short note a parent can open"}',
  dots: '{"t": "", "list": ["two to four whole numbers from 1 to 6, as text: the size of each group of dots, at most 15 dots in all"], "more": "the total, then one or two ways to see it"}',
  lean: '{"t": "a plain sentence of 4 to 7 words whose meaning changes with the stressed word"}',
  turns: '{"t": "one opening sentence of a playful story"}',
  plain: '{"t": "the line on the card"}', none: '',
}

/** Shuffled copy. */
export function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** Writes about eight new cards. Resolves [] when Claude is unavailable or nothing usable came back. */
export async function writeCards(game: Game, signal: AbortSignal): Promise<GameCard[]> {
  const sample = await claudeSample()
  if (!sample || signal.aborted) return []
  const known = [...(game.cards ?? []), ...freshCards(game.id)]
  const reply = await sample.json<{ cards?: GameCard[] }>(`Write 8 new cards for a spoken family game for a parent and a child aged 6–9 in India.

Game: ${game.title}
How it is played: ${game.how}
${game.cardAsk ? 'Line printed above each card: ' + game.cardAsk : ''}
Examples of good cards: ${JSON.stringify((game.cards ?? []).slice(0, 5).map(({ t, list, more }) => ({ t, list, more })))}
Already used, do not repeat: ${JSON.stringify(known.slice(-60).map(c => c.t || (c.list ?? []).join(', ')))}

Match the examples in length and tone: warm, plain British English, concrete, a little playful, everyday Indian life where natural. Any fact must be well established. No scores, winners, timers, brands, real people, or quotations from books or songs. Avoid violence, illness, death, bodies and looks, religion, caste, and anything frightening or shaming.
Reply with only JSON: {"cards": [${shape[game.deck]}]}`, { signal, cache: false })
  const seen = new Set(known.map(cardKey))
  const size = game.deck === 'secret' ? 3 : game.deck === 'four' ? 4 : 0
  const cards = (Array.isArray(reply?.cards) ? reply.cards : []).flatMap((c): GameCard[] => {
    const t = typeof c?.t === 'string' ? c.t.trim().slice(0, 160) : ''
    const list = Array.isArray(c?.list) ? c.list.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map(x => x.trim().slice(0, 30)) : []
    const more = typeof c?.more === 'string' ? c.more.trim().slice(0, 240) : ''
    const groups = list.map(Number)
    if (game.deck === 'dots' ? list.length < 2 || list.length > 4 || groups.some(n => !Number.isInteger(n) || n < 1 || n > 6) : size ? list.length !== size : !t) return []
    if (game.deck === 'secret' && !t) return []
    const opens = game.deck === 'reveal' || game.deck === 'dots'
    if (opens && !more) return []
    const card: GameCard = { t: game.deck === 'four' || game.deck === 'dots' ? '' : t, ...(size || game.deck === 'dots' ? { list } : {}), ...(opens ? { more } : {}), fresh: true }
    if (seen.has(cardKey(card))) return []
    seen.add(cardKey(card))
    return [card]
  })
  if (cards.length) try { localStorage.setItem(STORE, JSON.stringify({ ...all(), [game.id]: [...freshCards(game.id), ...cards].slice(-40) })) } catch { /* kept for this visit only */ }
  return cards
}
