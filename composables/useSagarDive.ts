import { SAGAR_LIST_PROMPTS, SAGAR_NUMBER_PROMPTS, type SagarPrompt } from '~/data/bhaktiSagar'
import { judgeSagarGuess, SAGAR_PROMPTS_PER_DIVE, SAGAR_SECONDS, scoreSagarDive } from '~/utils/bhaktiSagar'

export type SagarPhase = 'intro' | 'countdown' | 'answer' | 'sinking' | 'reveal' | 'done'

type SavedDive = {
  prompts: string[]
  /** What was typed for each prompt so far, '' where the clock ran out. */
  answers: string[]
  /** Milliseconds taken over each. */
  spent: number[]
  /** When the open prompt's clock starts, or null between prompts. */
  opensAt: number | null
}

const COUNTDOWN_MS = 3_000
const CLOCK_MS = SAGAR_SECONDS * 1000

/**
 * One dive, saved after every move so a reload picks it up. Unlike the puzzle
 * games the clock is a deadline and keeps running if you leave, because pausing
 * it would leave time to look the answer up.
 */
export function useSagarDive(storageKey: string, options: {
  deal: () => SagarPrompt[]
  /** Called once per dive, as the last answer locks in. A reload does not call it again. */
  onComplete: () => void
}) {
  const phase = ref<SagarPhase>('intro')
  const prompts = shallowRef<SagarPrompt[]>([])
  const answers = ref<string[]>([])
  const spent = ref<number[]>([])
  const opensAt = ref<number | null>(null)
  const now = ref(0)
  const message = ref('')
  /** Goes up on every guess that does not count, so the page can shake the box. */
  const misses = ref(0)

  const results = computed(() => scoreSagarDive(prompts.value.slice(0, answers.value.length), answers.value))
  const score = computed(() => results.value.reduce((sum, result) => sum + result.points, 0))
  const timeMs = computed(() => spent.value.reduce((sum, ms) => sum + ms, 0))
  const complete = computed(() => answers.value.length === SAGAR_PROMPTS_PER_DIVE)
  /** The prompt on screen: the open one, or the one just answered. */
  const index = computed(() => {
    const open = phase.value === 'countdown' || phase.value === 'answer'
    return Math.max(0, answers.value.length - (open || phase.value === 'intro' ? 0 : 1))
  })
  const prompt = computed(() => prompts.value[index.value] || null)
  const countdown = computed(() => Math.max(1, Math.ceil(((opensAt.value ?? 0) - now.value) / 1000)))
  const msLeft = computed(() => opensAt.value == null
    ? 0
    : Math.min(CLOCK_MS, Math.max(0, opensAt.value + CLOCK_MS - now.value)))

  function save() {
    try {
      const run: SavedDive = {
        prompts: prompts.value.map(item => item.id),
        answers: answers.value,
        spent: spent.value,
        opensAt: opensAt.value
      }
      localStorage.setItem(storageKey, JSON.stringify(run))
    } catch {}
  }

  function load() {
    try {
      const run = JSON.parse(localStorage.getItem(storageKey) || 'null') as SavedDive | null
      if (!run) return
      const bank = new Map([...SAGAR_LIST_PROMPTS, ...SAGAR_NUMBER_PROMPTS].map(item => [item.id, item]))
      const found = run.prompts.map(id => bank.get(id)).filter((item): item is SagarPrompt => !!item)
      if (found.length !== SAGAR_PROMPTS_PER_DIVE) return
      prompts.value = found
      answers.value = run.answers
      spent.value = run.spent
      opensAt.value = run.opensAt
    } catch {
      return
    }
    now.value = Date.now()
    if (opensAt.value != null) {
      phase.value = now.value < opensAt.value ? 'countdown' : 'answer'
      tick()
    } else if (answers.value.length) phase.value = complete.value ? 'done' : 'reveal'
  }

  function begin() {
    prompts.value = options.deal()
    answers.value = []
    spent.value = []
    message.value = ''
    now.value = Date.now()
    opensAt.value = now.value + COUNTDOWN_MS
    phase.value = 'countdown'
    save()
  }

  function lock(answer: string, ms: number) {
    answers.value = [...answers.value, answer]
    spent.value = [...spent.value, Math.round(ms)]
    opensAt.value = null
    message.value = ''
    phase.value = 'sinking'
    save()
    if (complete.value) options.onComplete()
  }

  /** Tries an answer. Only one that counts is locked in; the rest cost nothing but time. */
  function guess(text: string): boolean {
    const typed = text.trim().slice(0, 80)
    tick()
    if (phase.value !== 'answer' || !prompt.value || !typed) return false
    const judged = judgeSagarGuess(prompt.value, typed)
    if (judged.status === 'hit') {
      lock(typed, now.value - opensAt.value!)
      return true
    }
    misses.value++
    message.value = judged.status === 'invalid'
      ? judged.message
      : judged.status === 'near'
        ? 'So close. Check the spelling.'
        : `“${typed}” isn’t one we have. Try another.`
    return false
  }

  /** The camera has come to rest, so show what the answer was worth. */
  function settle() {
    if (phase.value === 'sinking') phase.value = 'reveal'
  }

  function next() {
    if (phase.value !== 'reveal') return
    if (complete.value) {
      phase.value = 'done'
      return
    }
    now.value = Date.now()
    opensAt.value = now.value
    phase.value = 'answer'
    save()
  }

  function tick() {
    if (opensAt.value == null) return
    now.value = Date.now()
    if (phase.value === 'countdown' && now.value >= opensAt.value) phase.value = 'answer'
    if (phase.value === 'answer' && msLeft.value <= 0) lock('', CLOCK_MS)
  }

  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    timer = setInterval(tick, 100)
    document.addEventListener('visibilitychange', tick)
  })
  onUnmounted(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', tick)
  })

  return { phase, prompts, answers, results, score, timeMs, complete, index, prompt, countdown, msLeft, message, misses, load, begin, guess, settle, next }
}
