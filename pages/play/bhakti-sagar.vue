<template>
  <div class="min-h-screen bg-[hsl(var(--background))] px-4 pb-24 pt-0 md:pt-12">
    <div class="mx-auto max-w-lg">
      <GameTopBar class="-mx-4 !mb-0 px-4 md:!mb-4">
        <template #status>
          <NuxtLink
            :to="unlimited ? DAILY : UNLIMITED"
            class="game-bar-pill tap-target text-[hsl(var(--primary))]"
          >
            <component :is="unlimited ? IconCalendar : IconInfinity" class="h-4 w-4" aria-hidden="true" />
            {{ unlimited ? 'Daily' : 'Unlimited' }}
          </NuxtLink>
        </template>
      </GameTopBar>
      <h1 class="sr-only">Bhakti Sagar</h1>
      <GameMissedDayBanner v-if="playDay.isArchive && !unlimited" class="mt-4" :label="playDay.label" path="/play/bhakti-sagar" />

      <div v-if="playedElsewhere" class="mt-4 space-y-3">
        <GamePlayedElsewhere title="Bhakti Sagar" :summary="elsewhereResult?.detail" />
        <p class="text-center text-sm">
          <NuxtLink :to="UNLIMITED" class="font-semibold text-[hsl(var(--primary))] underline">Play an unlimited dive</NuxtLink>
        </p>
      </div>

      <section
        v-else
        ref="stage"
        class="sagar-stage -mx-4 sm:mx-0 sm:rounded-3xl"
        :style="stageHeight ? { height: `${stageHeight}px` } : undefined"
        aria-label="Bhakti Sagar"
      >
        <SagarScene ref="scene" :base="lineBase" :landed="landed" :diver-y="diverY" @depth="depth = $event" @cross="sound.play('depth', $event)" />

        <div class="sagar-diver" :style="{ top: `${diverY - 38}px` }">
          <div class="sagar-float"><SagarLogo /></div>
        </div>

        <!-- Depth, the seven prompts and the score. -->
        <div v-if="dive.phase.value !== 'intro' && dive.phase.value !== 'done'" class="sagar-hud">
          <span class="tabular-nums">{{ Math.round(depth).toLocaleString('en-GB') }} m</span>
          <span class="flex gap-1.5" role="img" :aria-label="`Prompt ${dive.index.value + 1} of ${SAGAR_PROMPTS_PER_DIVE}`">
            <i
              v-for="n in SAGAR_PROMPTS_PER_DIVE"
              :key="n"
              class="sagar-pip"
              :class="{ 'sagar-pip-open': n - 1 === dive.index.value && !pipColor(n - 1) }"
              :style="{ background: pipColor(n - 1) }"
            />
          </span>
          <span class="tabular-nums">{{ shownScore }} <span class="sr-only">points</span></span>
        </div>

        <div v-if="dive.phase.value === 'intro'" class="sagar-intro">
          <p class="sagar-title">Bhakti Sagar</p>
          <p class="sagar-tagline">Seven prompts. 25 seconds each.<br>The rarer your answer, the deeper you go.</p>
          <div class="sagar-start">
            <button type="button" class="sagar-button" :disabled="!ready" @click="begin">
              {{ unlimited ? `Begin dive #${endless.dives + 1}` : playDay.isArchive ? 'Begin this dive' : 'Begin today’s dive' }}
            </button>
            <p v-if="unlimited" class="sagar-note">
              Unlimited: dive as often as you like.<template v-if="endless.best"> Your deepest is {{ sagarDepth(endless.best) }}.</template>
            </p>
            <p v-else class="sagar-note">The clock keeps going if you leave.</p>
          </div>
        </div>

        <div v-if="dive.phase.value === 'countdown'" class="sagar-countdown" role="status">
          <p>Your clock starts in</p>
          <span :key="dive.countdown.value">{{ dive.countdown.value }}</span>
        </div>

        <!-- Always on the page, only hidden, so a tap on Begin can open the phone's keyboard straight away. -->
        <form
          class="sagar-card"
          :class="{ 'sagar-card-hidden': dive.phase.value !== 'answer' }"
          autocomplete="off"
          @submit.prevent="submit"
        >
          <template v-if="dive.phase.value === 'answer' && dive.prompt.value">
            <div class="flex items-center justify-between gap-3">
              <span class="sagar-chip">{{ SAGAR_CATEGORY_LABELS[dive.prompt.value.category] }}</span>
              <span role="timer" class="text-lg font-bold tabular-nums" :class="secondsLeft <= 5 ? 'text-red-600' : 'text-[hsl(var(--primary))]'">
                {{ secondsLeft }}<span class="sr-only"> seconds left</span>
              </span>
            </div>
            <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[hsl(var(--golden-100))]" aria-hidden="true">
              <div
                class="h-full rounded-full"
                :class="secondsLeft <= 5 ? 'bg-red-500' : 'bg-[hsl(var(--golden-500))]'"
                :style="{ width: `${dive.msLeft.value / (SAGAR_SECONDS * 10)}%` }"
              />
            </div>
          </template>
          <label for="sagar-answer" class="mt-2.5 block text-balance font-display text-lg font-bold leading-snug text-[hsl(var(--primary))]">
            {{ dive.phase.value === 'answer' ? dive.prompt.value?.ask : 'Your answer' }}
          </label>
          <div class="mt-2.5 flex gap-2" :class="{ 'sagar-shake': shaking }" @animationend="shaking = false">
            <input
              id="sagar-answer"
              ref="input"
              v-model="typed"
              type="text"
              class="sagar-input"
              :placeholder="placeholder"
              :tabindex="dive.phase.value === 'answer' ? 0 : -1"
              maxlength="60"
              enterkeyhint="go"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              aria-describedby="sagar-message"
            >
            <button type="submit" class="sagar-send" :tabindex="dive.phase.value === 'answer' ? 0 : -1" @pointerdown.prevent>Dive</button>
          </div>
          <p id="sagar-message" class="mt-1.5 min-h-5 text-sm leading-5 text-red-700" role="status">{{ dive.message.value }}</p>
        </form>

        <Transition name="sagar-pop">
          <div v-if="dive.phase.value === 'reveal' && last" class="sagar-reveal" role="status">
            <p v-if="last.answer" class="text-lg font-bold">{{ last.answer }}</p>
            <template v-if="last.points && lastTier">
              <p class="sagar-points" :style="{ color: lastTier.color }">+{{ last.points }}</p>
              <p class="font-bold" :style="{ color: lastTier.color }">{{ lastTier.emoji }} {{ lastTier.name }}</p>
              <p class="mt-1 text-sm text-white/85">{{ lastPrompt?.kind === 'number' ? NUMBER_LINES[lastTier.id] : lastTier.line }}</p>
            </template>
            <template v-else>
              <p class="sagar-points text-white/80">+0</p>
              <p class="text-sm text-white/85">{{ last.answer ? 'Too far out to sink.' : 'Time’s up. You stay where you are.' }}</p>
            </template>
            <p v-if="lastPrompt?.kind === 'number'" class="mt-2 text-sm text-white/85">
              <strong class="text-[#ffe08a]">{{ sagarNumberLabel(lastPrompt, lastPrompt.answer) }}.</strong> {{ lastPrompt.note }}
            </p>
            <button type="button" class="sagar-button mt-3" @pointerdown.prevent @click="goOn">
              {{ dive.complete.value ? 'See your dive' : 'Go deeper' }}
            </button>
          </div>
        </Transition>

        <div v-if="dive.phase.value === 'done'" class="sagar-reveal sagar-done">
          <p class="text-sm font-semibold text-white/85">{{ unlimited ? `Unlimited dive #${endless.dives}` : playDay.isArchive ? playDay.label : 'Today’s dive' }}</p>
          <p class="sagar-points text-[#ffe08a]">{{ sagarDepth(dive.score.value) }}</p>
          <p class="text-sm text-white/85">{{ dive.score.value }} of {{ SAGAR_MAX_SCORE }} points<template v-if="unlimited && newBest"> · your deepest yet</template></p>
          <p class="mt-2 text-xl tracking-widest" aria-hidden="true">{{ emojiRow }}</p>
          <div class="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" class="sagar-button" @click="shareResult">{{ shareCopied ? 'Copied!' : 'Share' }}</button>
            <button v-if="unlimited" type="button" class="sagar-button sagar-button-quiet" @click="begin">Dive again</button>
            <NuxtLink v-else :to="UNLIMITED" class="sagar-button sagar-button-quiet">Play unlimited</NuxtLink>
          </div>
        </div>
      </section>

      <div v-if="dive.phase.value === 'done' && !playedElsewhere" class="mt-4 space-y-4">
        <div v-if="!unlimited" class="text-center text-sm">
          <p v-if="playDay.isArchive" class="text-emerald-700">A missed day, played for fun.</p>
          <p v-else-if="submitted" class="text-emerald-700">Your dive is on the leaderboard. A new one arrives at midnight.</p>
          <NuxtLink
            v-else-if="!isLoggedIn"
            to="/login?redirect=/play/bhakti-sagar"
            class="inline-block rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800"
          >
            Sign in to submit your dive
          </NuxtLink>
          <button
            v-else
            type="button"
            class="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            :disabled="submitting"
            @click="submitToLeaderboard"
          >
            {{ submitting ? 'Submitting…' : 'Submit to leaderboard' }}
          </button>
          <p v-if="submitError" class="mt-2 text-red-600">{{ submitError }}</p>
        </div>

        <section class="rounded-2xl border border-[hsl(var(--golden-200))] bg-white p-4 sm:p-5">
          <h2 class="font-display text-lg font-bold">Your answers</h2>
          <ol class="mt-2 divide-y divide-[hsl(var(--border))]">
            <li v-for="(item, i) in review" :key="item.prompt.id" class="py-3 last:pb-0">
              <p class="text-sm text-[hsl(var(--muted-foreground))]">{{ i + 1 }}. {{ item.prompt.ask }}</p>
              <p class="mt-1 flex items-baseline justify-between gap-3 font-semibold">
                <span>{{ item.result.answer || 'No answer' }}</span>
                <span class="shrink-0 text-sm tabular-nums text-[hsl(var(--primary))]">
                  <template v-if="item.tier">{{ item.tier.emoji }} {{ item.tier.name }} · </template>{{ item.result.points }}
                </span>
              </p>
              <p v-if="item.prompt.kind === 'number'" class="mt-1 text-sm">
                <strong>{{ sagarNumberLabel(item.prompt, item.prompt.answer) }}.</strong> {{ item.prompt.note }}
              </p>
              <p v-else-if="item.result.tier !== 'garbhagruh'" class="mt-1 text-sm">
                Worth 100: {{ item.deepest.join(', ') }}
              </p>
            </li>
          </ol>
        </section>
      </div>

      <div class="mt-4">
        <GameHowTo>
          <ul class="list-disc space-y-2 pl-5">
            <li>Each prompt asks you to name something. You have 25 seconds, and as many tries as you need.</li>
            <li>The first answer that counts is locked in. Spelling can be a little off.</li>
            <li>Answers everyone thinks of sink you 100 m. The rarest sink you 1,000 m.</li>
            <li>The last prompt is a date or a number from our mandir. The closer you are, the deeper you go.</li>
            <li>The clock keeps going if you leave, so start when you have a few minutes.</li>
            <li>The daily dive is the same for everyone and counts for the leaderboard. Unlimited is for practice.</li>
          </ul>
          <ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
            <li v-for="tier in SAGAR_TIERS" :key="tier.id" class="flex justify-between gap-2">
              <span>{{ tier.emoji }} {{ tier.name }}</span><span class="tabular-nums">{{ tier.points }}</span>
            </li>
          </ul>
        </GameHowTo>
      </div>

      <template v-if="counts">
        <GameLeaderboard
          :entries="entries"
          :loading="boardLoading"
          :date-id="dateId"
          :current-user-id="auth.user.value?.uid"
          game="bhakti-sagar"
          :format-score="formatBoardScore"
        >
          <template v-if="!isLoggedIn">
            <NuxtLink to="/login?redirect=/play/bhakti-sagar" class="text-[hsl(var(--primary))] underline">Sign in</NuxtLink>
            to submit yours.
          </template>
        </GameLeaderboard>
        <GameCrowns :ids="['bhakti-sagar-deepest']" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IconCalendar, IconInfinity } from '@tabler/icons-vue'
import type SagarScene from '~/components/SagarScene.vue'
import { formatElapsed } from '~/composables/useGameTimer'
import { SAGAR_CATEGORY_LABELS } from '~/data/bhaktiSagar'
import {
  deepestSagarAnswers, pickSagarDive, pickUnlimitedDive, SAGAR_MAX_SCORE, SAGAR_PROMPTS_PER_DIVE, SAGAR_SECONDS,
  SAGAR_TIERS, sagarNumberLabel, sagarTier, type SagarTierId
} from '~/utils/bhaktiSagar'
import { SAGAR_METRES_PER_POINT, sagarDepth } from '~/utils/bhaktiSagarDepth'
import { ukDateId } from '~/utils/gameDay'

definePageMeta({ key: route => route.fullPath })

const DAILY = '/play/bhakti-sagar'
const UNLIMITED = { path: DAILY, query: { mode: 'unlimited' } }
const ENDLESS_KEY = 'bhakti-sagar-unlimited'
/** Number prompts are about closeness, not rarity, so they get their own words. */
const NUMBER_LINES: Partial<Record<SagarTierId, string>> = {
  garbhagruh: 'Exactly right.',
  pradakshina: 'So close.',
  sabha: 'Not far off.',
  shoes: 'In the right part of town.',
  toran: 'A fair way out, but it counts.'
}

const route = useRoute()
const playDay = usePlayDay()
const unlimited = route.query.mode === 'unlimited'
/** Only today's daily dive reaches the leaderboard, crowns and streaks. */
const counts = !unlimited && !playDay.isArchive

const auth = useAuth()
const isLoggedIn = computed(() => !!auth.user.value)
const achievements = useAchievements()
const sound = useGameSound()
const { share, shareCopied } = useShareResult()
const { entries, loading: boardLoading, dateId, submitScore, refetch } = useGameLeaderboard('bhakti-sagar', { sort: 'desc' })
const { playedElsewhere, result: elsewhereResult, markDone, backfill } = useDailyGameCompletion('bhakti-sagar', { archive: !counts })

/** Unlimited play, kept on this device: dives finished, the best score, and prompts already asked. */
const endless = ref<{ dives: number; best: number; seen: string[] }>({ dives: 0, best: 0, seen: [] })
const newBest = ref(false)

const dive = useSagarDive(unlimited ? `${ENDLESS_KEY}-dive` : `bhakti-sagar:${playDay.dateId}`, {
  deal() {
    if (!unlimited) return pickSagarDive(playDay.dateId)
    const dealt = pickUnlimitedDive(endless.value.seen, playDay.today)
    endless.value = { ...endless.value, seen: dealt.seen }
    saveEndless()
    return dealt.prompts
  },
  onComplete() {
    if (unlimited) {
      newBest.value = dive.score.value > endless.value.best
      endless.value = { ...endless.value, dives: endless.value.dives + 1, best: Math.max(endless.value.best, dive.score.value) }
      saveEndless()
    } else if (playDay.dateId === ukDateId()) void markDone(outcome())
  }
})

const ready = ref(false)
const typed = ref('')
const shaking = ref(false)
const depth = ref(0)
const input = ref<HTMLInputElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const scene = ref<InstanceType<typeof SagarScene> | null>(null)
const stageHeight = ref(0)
const { submitted, markSubmitted } = useDailySubmitFlag('bhakti-sagar')
const submitting = ref(false)
const submitError = ref('')

const diverY = computed(() => {
  const height = stageHeight.value || 640
  // On a short screen (keyboard open) it drops lower, to clear the question card.
  return height - Math.max(44, Math.min(height * 0.235, height - 300))
})
const secondsLeft = computed(() => Math.ceil(dive.msLeft.value / 1000))
const last = computed(() => dive.results.value.at(-1) || null)
const lastPrompt = computed(() => dive.prompts.value[dive.results.value.length - 1] || null)
const lastTier = computed(() => sagarTier(last.value?.tier))
/** The score, holding back an answer's points until the camera has shown them. */
const shownScore = computed(() => dive.phase.value === 'sinking' ? dive.score.value - (last.value?.points || 0) : dive.score.value)
const lineBase = computed(() => {
  if (dive.phase.value === 'answer') return dive.score.value * SAGAR_METRES_PER_POINT
  if (dive.phase.value === 'sinking' || dive.phase.value === 'reveal') return (dive.score.value - (last.value?.points || 0)) * SAGAR_METRES_PER_POINT
  return null
})
const landed = computed(() => dive.phase.value === 'reveal' ? last.value?.tier ?? null : null)
const placeholder = computed(() => {
  const prompt = dive.prompt.value
  if (prompt?.kind !== 'number') return 'Type your answer'
  return { year: 'Type a year', day: 'Type a day, 1 to 31', pounds: 'Type an amount in £', count: 'Type a number' }[prompt.unit]
})
const review = computed(() => dive.prompts.value.map((prompt, i) => {
  const result = dive.results.value[i] || { answer: '', tier: null, points: 0 }
  return { prompt, result, tier: sagarTier(result.tier), deepest: deepestSagarAnswers(prompt).slice(0, 5) }
}))
const emojiRow = computed(() => dive.results.value.map(result => sagarTier(result.tier)?.emoji || '▫️').join(''))

function pipColor(i: number) {
  if (i > dive.results.value.length - (dive.phase.value === 'sinking' ? 2 : 1)) return undefined
  return sagarTier(dive.results.value[i]?.tier)?.color || 'rgba(255, 255, 255, 0.35)'
}

function saveEndless() {
  try {
    localStorage.setItem(ENDLESS_KEY, JSON.stringify(endless.value))
  } catch {}
}

/** Must run inside a tap, or phones will not open the keyboard. */
function focusInput(numeric: boolean) {
  const box = input.value
  if (!box) return
  const mode = numeric ? 'numeric' : 'text'
  if (box.inputMode !== mode && document.activeElement === box) box.blur()
  box.inputMode = mode
  box.focus({ preventScroll: true })
}

function begin() {
  if (playedElsewhere.value) return
  newBest.value = false
  typed.value = ''
  sound.unlock()
  sound.play('splash')
  dive.begin()
  focusInput(false)
  void scene.value?.jump(null)
  void scene.value?.sink(0)
  stage.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

function submit() {
  // Return moves on from a reveal too, so a keyboard player never needs the mouse.
  if (dive.phase.value === 'reveal') return goOn()
  if (dive.phase.value !== 'answer' || !typed.value.trim()) return
  if (dive.guess(typed.value)) typed.value = ''
  else if (dive.phase.value === 'answer') {
    shaking.value = true
    sound.play('wrong')
    sound.buzz([30, 40, 30])
    input.value?.select()
  }
}

let revealedAt = 0
function goOn() {
  // A second press meant for the answer must not skip its reveal.
  if (Date.now() - revealedAt < 500) return
  dive.next()
  typed.value = ''
  if (dive.phase.value === 'answer') focusInput(dive.prompt.value?.kind === 'number')
  else input.value?.blur()
}

watch(dive.phase, async (phase) => {
  if (phase === 'answer') typed.value = ''
  if (phase !== 'sinking') return
  const points = last.value?.points || 0
  if (points) sound.play('splash')
  else sound.play('lose')
  await scene.value?.sink(dive.score.value * SAGAR_METRES_PER_POINT)
  if (dive.phase.value !== 'sinking') return
  if (last.value?.tier === 'garbhagruh') {
    sound.play('garbhagruh')
    sound.buzz([20, 40, 20, 40, 60])
  }
  revealedAt = Date.now()
  dive.settle()
}, { flush: 'post' })

watch(secondsLeft, (now, before) => {
  if (dive.phase.value === 'answer' && now < before && now > 0 && now <= 5) sound.play('tap')
})

const outcome = () => ({ score: dive.score.value, timeMs: dive.timeMs.value, detail: sagarDepth(dive.score.value) })

backfill(outcome)

async function submitToLeaderboard() {
  if (!counts || !auth.user.value || !dive.complete.value || submitted.value || submitting.value) return
  submitError.value = ''
  submitting.value = true
  const userName = auth.userName.value || auth.userEmail.value || 'Player'
  try {
    await submitScore({
      timeMs: dive.timeMs.value,
      proof: { answers: dive.answers.value },
      userName,
      userId: auth.user.value.uid,
      dateId: playDay.dateId
    })
    markSubmitted()
    try {
      await achievements.processResult('bhakti-sagar', { score: dive.score.value, timeMs: dive.timeMs.value, userName })
    } catch {}
    if (!entries.value.length) await refetch()
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : 'Could not submit your dive.'
  } finally {
    submitting.value = false
  }
}

watch([entries, () => auth.user.value?.uid], ([list, uid]) => {
  if (uid && list.some(entry => entry.userId === uid)) submitted.value = true
})
watch([dive.complete, () => auth.user.value?.uid], ([done, uid]) => {
  if (done && uid) void submitToLeaderboard()
})

function formatBoardScore(entry: { score?: number; timeMs?: number }) {
  return `${sagarDepth(entry.score ?? 0)}${entry.timeMs != null ? ` · ${formatElapsed(entry.timeMs)}` : ''}`
}

function shareResult() {
  void share([
    unlimited ? `Bhakti Sagar · unlimited dive #${endless.value.dives}` : 'Bhaktiras Bhakti Sagar',
    `I went ${sagarDepth(dive.score.value)} deep 🛕`,
    '',
    emojiRow.value,
    '',
    `Dive in: ${window.location.origin}${DAILY}`
  ].join('\n'))
}

const resting = computed(() => dive.phase.value === 'intro' || dive.phase.value === 'done')

/**
 * Fits the scene to what is showing: under the site's header before a dive, then
 * the whole screen, shrinking to sit above a phone's keyboard.
 */
function fit() {
  const above = resting.value && stage.value
    ? stage.value.getBoundingClientRect().top + window.scrollY
    : window.innerWidth >= 768 ? 130 : 53
  const room = (window.visualViewport?.height || window.innerHeight) - above
  stageHeight.value = Math.round(Math.min(760, Math.max(340, room)))
}
watch(resting, fit, { flush: 'post' })

// An "add to your phone" card must not cover the question while the clock runs.
const { held: promptsHeld } = useAppPrompts()
watch(resting, (rest) => { promptsHeld.value = !rest })
onUnmounted(() => { promptsHeld.value = false })

onMounted(async () => {
  try {
    const saved = JSON.parse(localStorage.getItem(ENDLESS_KEY) || 'null')
    if (unlimited && saved) endless.value = { dives: Number(saved.dives) || 0, best: Number(saved.best) || 0, seen: Array.isArray(saved.seen) ? saved.seen : [] }
  } catch {}
  fit()
  window.visualViewport?.addEventListener('resize', fit)
  window.addEventListener('resize', fit)
  dive.load()
  ready.value = true
  await nextTick()
  if (dive.phase.value !== 'intro') scene.value?.jump(dive.score.value * SAGAR_METRES_PER_POINT)
})
onUnmounted(() => {
  window.visualViewport?.removeEventListener('resize', fit)
  window.removeEventListener('resize', fit)
})

usePageSeo('Bhakti Sagar', 'Name something, and the rarer your answer the deeper you sink. A daily satsang game from the Woolwich mandir, with unlimited dives to practise.')
</script>

<style scoped>
.sagar-stage {
  position: relative;
  overflow: hidden;
  height: min(calc(100svh - 53px), 760px);
  scroll-margin-top: 53px;
  color: #fff;
  background: #7cbdec;
  isolation: isolate;
}
@media (min-width: 768px) {
  .sagar-stage {
    scroll-margin-top: 130px;
  }
}
.sagar-diver {
  position: absolute;
  left: 50%;
  z-index: 3;
  transform: translateX(-50%);
}
.sagar-float {
  animation: sagar-float 2.6s ease-in-out infinite alternate;
}
.sagar-hud {
  position: absolute;
  inset: 0 0 auto;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 10px 16px 14px;
  font-size: 0.9375rem;
  font-weight: 700;
  background: linear-gradient(rgba(6, 22, 52, 0.75), transparent);
}
.sagar-hud > :last-child {
  text-align: right;
}
.sagar-pip {
  width: 11px;
  height: 11px;
  border: 1.5px solid rgba(255, 255, 255, 0.75);
  border-radius: 9999px;
}
.sagar-pip-open {
  background: #fff;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.35);
}
.sagar-intro {
  position: absolute;
  inset: 0;
  z-index: 2;
  text-align: center;
  pointer-events: none;
}
.sagar-title {
  margin-top: 16px;
  font-size: clamp(2rem, 10vw, 2.75rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  color: #fff;
  text-shadow: 0 2px 14px rgba(10, 40, 90, 0.55);
}
.sagar-tagline {
  margin-top: 5px;
  font-weight: 600;
  line-height: 1.35;
  text-shadow: 0 1px 8px rgba(10, 40, 90, 0.7);
}
.sagar-start {
  position: absolute;
  inset: auto 0 8px;
  pointer-events: auto;
}
.sagar-note {
  margin-top: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
  text-shadow: 0 1px 6px rgba(0, 20, 50, 0.7);
}
.sagar-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 24px;
  border-radius: 9999px;
  background: linear-gradient(#ffd95c, #f7b51a);
  color: #4a0a2b;
  font-weight: 800;
  box-shadow: 0 10px 24px -10px rgba(0, 0, 0, 0.65);
  touch-action: manipulation;
}
.sagar-button:active {
  transform: translateY(1px);
}
.sagar-button:disabled {
  opacity: 0.6;
}
.sagar-button-quiet {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.6);
}
.sagar-countdown {
  position: absolute;
  top: 46px;
  left: 50%;
  z-index: 4;
  padding: 14px 32px 10px;
  border-radius: 22px;
  background: rgba(10, 20, 58, 0.94);
  text-align: center;
  font-weight: 700;
  white-space: nowrap;
  transform: translateX(-50%);
}
.sagar-countdown span {
  display: block;
  font-size: 5rem;
  font-weight: 800;
  line-height: 1.1;
  color: #ffe08a;
  animation: sagar-count 0.9s ease-out;
}
.sagar-card {
  position: absolute;
  inset: 46px 12px auto;
  z-index: 4;
  max-width: 430px;
  margin-inline: auto;
  padding: 12px 14px 8px;
  border-radius: 20px;
  background: #fffdf7;
  color: hsl(var(--foreground));
  box-shadow: 0 0 0 3px rgba(247, 181, 26, 0.85), 0 20px 45px -18px rgba(0, 0, 0, 0.7);
  transition: opacity 0.2s ease;
}
.sagar-card-hidden {
  opacity: 0;
  pointer-events: none;
}
.sagar-chip {
  padding: 2px 10px;
  border-radius: 9999px;
  background: hsl(var(--golden-100));
  color: #7a1030;
  font-size: 0.75rem;
  font-weight: 700;
}
.sagar-input {
  min-width: 0;
  flex: 1;
  height: 48px;
  padding: 0 14px;
  border: 2px solid hsl(var(--golden-200));
  border-radius: 14px;
  background: #fff;
  font-size: 1.0625rem;
  font-weight: 600;
}
.sagar-input:focus {
  border-color: hsl(var(--primary));
  outline: none;
}
.sagar-send {
  height: 48px;
  padding: 0 18px;
  border-radius: 14px;
  background: hsl(var(--primary));
  color: #fff;
  font-weight: 700;
}
.sagar-shake {
  animation: sagar-shake 0.35s ease;
}
.sagar-reveal {
  position: absolute;
  inset: 46px 14px auto;
  z-index: 4;
  max-width: 400px;
  margin-inline: auto;
  padding: 14px 18px 16px;
  border-radius: 22px;
  background: rgba(10, 20, 58, 0.94);
  text-align: center;
  box-shadow: inset 0 0 0 1.5px rgba(255, 224, 138, 0.55), 0 20px 45px -18px rgba(0, 0, 0, 0.8);
}
.sagar-points {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.sagar-pop-enter-active {
  transition: opacity 0.2s ease, transform 0.4s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.sagar-pop-leave-active {
  transition: opacity 0.12s ease;
}
.sagar-pop-enter-from {
  opacity: 0;
  transform: translateY(14px) scale(0.94);
}
.sagar-pop-leave-to {
  opacity: 0;
}
@keyframes sagar-float {
  from { transform: translateY(-5px) rotate(-4deg); }
  to { transform: translateY(6px) rotate(4deg); }
}
@keyframes sagar-count {
  from { opacity: 0; transform: scale(1.7); }
  30% { opacity: 1; }
  to { transform: scale(1); }
}
@keyframes sagar-shake {
  20%, 60% { transform: translateX(-7px); }
  40%, 80% { transform: translateX(7px); }
}
@media (prefers-reduced-motion: reduce) {
  .sagar-float,
  .sagar-countdown span,
  .sagar-shake {
    animation: none;
  }
}
</style>
