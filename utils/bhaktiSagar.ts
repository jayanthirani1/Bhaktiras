/**
 * The rules of Bhakti Sagar: seven prompts, 25 seconds each, and rarer answers
 * go deeper. The page plays with this code and the Cloud Functions score with
 * it (through `utils/gameVerify.ts`), so keep it free of Vue, Nuxt and Firebase.
 *
 * The prompts themselves are in `data/bhaktiSagar.ts`.
 */
import { SAGAR_LIST_PROMPTS, SAGAR_NUMBER_PROMPTS, type SagarListPrompt, type SagarNumberPrompt, type SagarPrompt } from '~/data/bhaktiSagar'
import { rngForSeed, shuffle } from '~/utils/seededRandom'

export const SAGAR_PROMPTS_PER_DIVE = 7
export const SAGAR_SECONDS = 25
export const SAGAR_MAX_SCORE = SAGAR_PROMPTS_PER_DIVE * 100

export type SagarTierId = 'toran' | 'shoes' | 'sabha' | 'pradakshina' | 'sinhasan' | 'garbhagruh'

export type SagarTier = {
  id: SagarTierId
  points: number
  name: string
  /** Shown under the points once an answer lands. */
  line: string
  emoji: string
  /** Colour on the dark water. All pass 4.5:1 against it. */
  color: string
}

/** Walking into a mandir, from the gateway everyone passes to the innermost shrine. */
export const SAGAR_TIERS: SagarTier[] = [
  { id: 'toran', points: 10, name: 'Toran', line: 'The gateway. Everyone comes in this way.', emoji: '🚪', color: '#9fc4d6' },
  { id: 'shoes', points: 15, name: 'Shoe rack', line: 'Felt like a clever pick. So did everyone else’s.', emoji: '👟', color: '#c9b79a' },
  { id: 'sabha', points: 30, name: 'Sabha', line: 'A good answer, and a fair few in the sabha said it too.', emoji: '🙏', color: '#7fd1c0' },
  { id: 'pradakshina', points: 60, name: 'Pradakshina', line: 'Not many walk this far round. Lovely answer.', emoji: '🔔', color: '#ffb871' },
  { id: 'sinhasan', points: 85, name: 'Sinhasan', line: 'Right at the front. Very few would think of it.', emoji: '🪷', color: '#ff9ec2' },
  { id: 'garbhagruh', points: 100, name: 'Garbhagruh', line: 'The innermost shrine. It does not go any deeper.', emoji: '✨', color: '#ffd84d' }
]

export function sagarTier(id: SagarTierId | null | undefined): SagarTier | null {
  return SAGAR_TIERS.find(tier => tier.id === id) || null
}

// ---------------------------------------------------------------------------
// Matching. Gujarati words are spelled many ways in English, so answers are
// compared by sound: Vrindavan and Vrundavan, Gita and Geeta, Shiv and Shiva.
// ---------------------------------------------------------------------------

/** Words that never change which answer is meant. */
const FILLER = new Set(['a', 'an', 'the', 'shree', 'shri', 'shreemad', 'srimad', 'sri', 'lord', 'swami', 'maharaj', 'bhagvan', 'bhagwan', 'bhagavan', 'sadguru', 'avatar', 'dev', 'devi', 'mata', 'maa', 'ma'])

function words(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’'`.]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/** Folds one spelling to how it sounds. Not pretty, never shown. */
export function soundKey(value: string): string {
  return words(value).join('')
    .replace(/chh/g, 'ch')
    .replace(/ksh/g, 'x')
    .replace(/sh/g, 's')
    .replace(/ph/g, 'f')
    .replace(/([bcdgjkt])h/g, '$1')
    .replace(/w/g, 'v')
    .replace(/z/g, 'j')
    .replace(/q/g, 'k')
    .replace(/ee|ii|ea/g, 'i')
    .replace(/oo|uu|ou/g, 'u')
    .replace(/ru|ri/g, 'r')
    .replace(/jn|gy/g, 'gn')
    .replace(/y/g, 'i')
    .replace(/(.)\1+/g, '$1')
    .replace(/a$/, '')
}

/** The keys a spelling answers to: as typed, and again without honorifics, a trailing -ji or a plural. */
function soundKeys(value: string): string[] {
  const keys = [soundKey(value)]
  const core = words(value).filter(word => !FILLER.has(word)).join(' ')
  if (core) {
    keys.push(soundKey(core))
    // Dadaji and Dada, pillars and pillar.
    for (const ending of [/ji$/, /s$/]) {
      const bare = core.replace(ending, '').trim()
      if (bare.length >= 4) keys.push(soundKey(bare))
    }
  }
  return [...new Set(keys.filter(Boolean))]
}

/** Letters changed, added, dropped or swapped, giving up once past `limit`. */
function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  let before: number[] = []
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let best = Math.min(previous[j]! + 1, row[j - 1]! + 1, previous[j - 1]! + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, before[j - 2]! + 1)
      row.push(best)
    }
    if (Math.min(...row) > limit) return limit + 1
    before = previous
    previous = row
  }
  return previous[b.length]!
}

/** Slips forgiven for a word this long. Short words must be right: Kaka is not Kaki. */
function slipsAllowed(length: number) {
  return length >= 9 ? 2 : length >= 5 ? 1 : 0
}

export type SagarAnswer = { name: string; tier: SagarTierId; spellings: string[]; keys: string[] }

const answerCache = new Map<string, SagarAnswer[]>()

/** A list prompt's answers, commonest first, each with the keys it answers to. */
export function sagarAnswers(prompt: SagarListPrompt): SagarAnswer[] {
  const cached = answerCache.get(prompt.id)
  if (cached) return cached
  const answers = prompt.answers.flatMap((row, i) =>
    row.split(',').map(entry => entry.trim()).filter(Boolean).map((entry) => {
      const spellings = entry.split('|').map(item => item.trim()).filter(Boolean)
      return {
        name: spellings[0]!,
        tier: SAGAR_TIERS[i]!.id,
        spellings: spellings.map(spelling => words(spelling).join('')),
        keys: [...new Set(spellings.flatMap(soundKeys))]
      }
    })
  )
  answerCache.set(prompt.id, answers)
  return answers
}

export type SagarGuess =
  | { status: 'hit'; name: string; tier: SagarTierId | null; points: number }
  /** Close enough to be a spelling slip, but not close enough to be sure which answer. */
  | { status: 'near' }
  | { status: 'miss' }
  /** A number prompt given something that is not a sensible number. */
  | { status: 'invalid'; message: string }

function judgeList(prompt: SagarListPrompt, guess: string): SagarGuess {
  const keys = soundKeys(guess)
  if (!keys.length) return { status: 'miss' }
  const answers = sagarAnswers(prompt)
  const hit = (answer: SagarAnswer): SagarGuess => ({
    status: 'hit', name: answer.name, tier: answer.tier, points: sagarTier(answer.tier)!.points
  })
  // Spelled the same first, so Dikri is not taken for Dikro, nor Sev for Seva.
  const typed = words(guess).join('')
  const spelled = answers.find(answer => answer.spellings.includes(typed))
  if (spelled) return hit(spelled)
  for (const key of keys) {
    const sounded = answers.find(answer => answer.keys.includes(key))
    if (sounded) return hit(sounded)
  }
  let best: { answer: SagarAnswer; distance: number } | null = null
  let tied = false
  let near = false
  for (const answer of answers) {
    for (const target of answer.keys) {
      for (const key of keys) {
        const allowed = slipsAllowed(Math.min(key.length, target.length))
        const distance = editDistance(key, target, allowed + 1)
        if (distance > allowed) {
          near ||= distance === allowed + 1 && key.length >= 4 && target.length >= 4
          continue
        }
        if (!best || distance < best.distance) {
          best = { answer, distance }
          tied = false
        } else if (distance === best.distance && answer !== best.answer) tied = true
      }
    }
  }
  if (best && !tied) return hit(best.answer)
  return { status: best || near ? 'near' : 'miss' }
}

function parseNumber(guess: string): number | null {
  const match = guess.toLowerCase().replace(/[£,\s]/g, '').match(/^(\d+(?:\.\d+)?)(k)?(?:st|nd|rd|th|days?|years?|pounds?)?$/)
  return match ? Math.round(Number(match[1]) * (match[2] ? 1000 : 1)) : null
}

/** How far out each tier reaches on a number prompt, nearest first. Beyond the last scores nothing. */
const NUMBER_TIERS: SagarTierId[] = ['garbhagruh', 'pradakshina', 'sabha', 'shoes', 'toran']
const YEAR_STEPS = [1, 2, 5, 10]

export function sagarNumberLabel(prompt: SagarNumberPrompt, value: number): string {
  if (prompt.unit === 'pounds') return `£${value.toLocaleString('en-GB')}`
  if (prompt.unit === 'day') return `${value} ${prompt.month}`
  if (prompt.unit === 'count') return `${value} ${value === 1 ? prompt.noun?.replace(/s$/, '') : prompt.noun}`
  return String(value)
}

function judgeNumber(prompt: SagarNumberPrompt, guess: string): SagarGuess {
  const value = parseNumber(guess)
  if (prompt.unit === 'year') {
    if (value == null || value < 1000 || value > 2100) return { status: 'invalid', message: 'Type a full year, such as 1995.' }
  } else if (prompt.unit === 'day') {
    if (value == null || value < 1 || value > 31) return { status: 'invalid', message: 'Type a day of the month, from 1 to 31.' }
  } else if (value == null) return { status: 'invalid', message: 'Type a number.' }
  const off = Math.abs(value - prompt.answer)
  const steps = [0, ...(prompt.steps || YEAR_STEPS)]
  const reached = steps.findIndex(step => off <= step)
  const tier = reached < 0 ? null : NUMBER_TIERS[reached]!
  return { status: 'hit', name: sagarNumberLabel(prompt, value), tier, points: sagarTier(tier)?.points ?? 0 }
}

/** What a typed answer is worth. The first `hit` is final; anything else may be tried again. */
export function judgeSagarGuess(prompt: SagarPrompt, guess: string): SagarGuess {
  return prompt.kind === 'number' ? judgeNumber(prompt, guess) : judgeList(prompt, guess)
}

/** Every answer worth the full 100, for the review after a dive. */
export function deepestSagarAnswers(prompt: SagarPrompt): string[] {
  if (prompt.kind === 'number') return [sagarNumberLabel(prompt, prompt.answer)]
  return sagarAnswers(prompt).filter(answer => answer.tier === 'garbhagruh').map(answer => answer.name)
}

// ---------------------------------------------------------------------------
// The day's dive.
// ---------------------------------------------------------------------------

const LISTS_PER_DIVE = SAGAR_PROMPTS_PER_DIVE - 1
const DAYS_PER_CYCLE = Math.floor(SAGAR_LIST_PROMPTS.length / LISTS_PER_DIVE)
/**
 * The bank is split into blocks played in the same order every cycle, with the
 * prompts reshuffled inside each. The dives never repeat, and a prompt cannot
 * come back until the other blocks have been played.
 */
const BLOCKS = 3
const DAYS_PER_BLOCK = Math.floor(DAYS_PER_CYCLE / BLOCKS)

/** Shuffles, but deals each category out evenly so no dive is all food or all places. */
export function dealSagarPrompts(prompts: SagarListPrompt[], rnd: () => number): SagarListPrompt[] {
  const byCategory = new Map<string, SagarListPrompt[]>()
  for (const prompt of prompts) byCategory.set(prompt.category, [...(byCategory.get(prompt.category) || []), prompt])
  return [...byCategory.values()]
    .flatMap(group => shuffle(group, rnd).map((prompt, i) => ({ prompt, at: (i + rnd()) / group.length })))
    .sort((a, b) => a.at - b.at)
    .map(item => item.prompt)
}

/** The list prompts of one cycle, in the order they are asked. */
function cycleOrder(cycle: number): SagarListPrompt[] {
  const bank = dealSagarPrompts(SAGAR_LIST_PROMPTS, rngForSeed('bhakti-sagar'))
  const size = DAYS_PER_BLOCK * LISTS_PER_DIVE
  return Array.from({ length: BLOCKS }, (_, block) => {
    // The last block takes any left over, and leaves out a different few each cycle.
    const last = block === BLOCKS - 1
    const prompts = bank.slice(block * size, last ? undefined : (block + 1) * size)
    const days = last ? DAYS_PER_CYCLE - block * DAYS_PER_BLOCK : DAYS_PER_BLOCK
    return dealSagarPrompts(prompts, rngForSeed(`bhakti-sagar:${cycle}:${block}`)).slice(0, days * LISTS_PER_DIVE)
  }).flat()
}

function dayNumber(dateId: string): number {
  const [year, month, day] = dateId.split('-').map(Number)
  return Math.floor(Date.UTC(year || 2026, (month || 1) - 1, day || 1) / 86_400_000)
}

const mod = (n: number, size: number) => ((n % size) + size) % size
/** 30 December 2026, so the first dives open with the mandir's own dates. */
const FIRST_DAY = 20_817

/** The day's seven prompts: six to name something, then one mandir date or number to finish on. */
export function pickSagarDive(dateId: string): SagarPrompt[] {
  const day = dayNumber(dateId) - FIRST_DAY
  const start = mod(day, DAYS_PER_CYCLE) * LISTS_PER_DIVE
  const lists = cycleOrder(Math.floor(day / DAYS_PER_CYCLE)).slice(start, start + LISTS_PER_DIVE)
  return [...lists, SAGAR_NUMBER_PROMPTS[mod(day, SAGAR_NUMBER_PROMPTS.length)]!]
}

/**
 * The next unlimited dive. `seen` is what this device has been asked since the
 * bank last ran out, so nothing repeats until everything has come up. Today's
 * daily prompts are held back so practice cannot spoil them.
 */
export function pickUnlimitedDive(seen: string[], dateId: string, rnd: () => number = Math.random): { prompts: SagarPrompt[]; seen: string[] } {
  const today = new Set(pickSagarDive(dateId).map(prompt => prompt.id))
  let used = new Set(seen)
  const take = <T extends SagarPrompt>(pool: T[], count: number, order: (items: T[]) => T[]): T[] => {
    const open = pool.filter(prompt => !today.has(prompt.id))
    let fresh = open.filter(prompt => !used.has(prompt.id))
    if (fresh.length < count) {
      const ids = new Set(pool.map(prompt => prompt.id))
      used = new Set([...used].filter(id => !ids.has(id)))
      fresh = open
    }
    const picked = order(fresh).slice(0, count)
    for (const prompt of picked) used.add(prompt.id)
    return picked
  }
  const lists = take(SAGAR_LIST_PROMPTS, LISTS_PER_DIVE, items => dealSagarPrompts(items, rnd))
  const numbers = take(SAGAR_NUMBER_PROMPTS, 1, items => shuffle(items, rnd))
  return { prompts: [...lists, ...numbers], seen: [...used] }
}

export type SagarResult = { answer: string; tier: SagarTierId | null; points: number }

/** Scores a dive from the answers locked in, '' where the clock ran out. */
export function scoreSagarDive(prompts: SagarPrompt[], answers: string[]): SagarResult[] {
  return prompts.map((prompt, i) => {
    const answer = answers[i] || ''
    const judged = answer ? judgeSagarGuess(prompt, answer) : null
    return judged?.status === 'hit'
      ? { answer: judged.name, tier: judged.tier, points: judged.points }
      : { answer: '', tier: null, points: 0 }
  })
}
