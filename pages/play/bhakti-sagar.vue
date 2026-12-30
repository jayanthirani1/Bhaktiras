<template>
  <div class="min-h-screen bg-[hsl(var(--background))] pb-24 md:pt-3">
    <GameTopBar class="!mb-0 px-[max(1rem,calc(50%-16rem))]">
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
    <div v-if="playedElsewhere || (playDay.isArchive && !unlimited)" class="mx-auto max-w-lg px-4 py-4">
      <GameMissedDayBanner v-if="playDay.isArchive && !unlimited" :label="playDay.label" path="/play/bhakti-sagar" />
      <div v-if="playedElsewhere" class="space-y-3">
        <GamePlayedElsewhere title="Bhakti Sagar" :summary="elsewhereResult?.detail" />
        <p class="text-center text-sm">
          <NuxtLink :to="UNLIMITED" class="font-semibold text-[hsl(var(--primary))] underline">Play an unlimited dive</NuxtLink>
        </p>
      </div>
    </div>

    <!-- Holds the scene's place on the page while a dive has it filling the screen. -->
    <div v-if="!playedElsewhere" ref="slot" class="sagar-slot" :style="restHeight ? { height: `${restHeight}px` } : undefined">
      <section
        class="sagar-stage"
        :class="{ 'sagar-stage-dive': diving, 'sagar-short': diving && diveHeight < 470 }"
        :style="diving ? { top: `${diveTop}px`, height: `${diveHeight}px`, '--open-top': `${openFrom.top}px`, '--open-bottom': `${openFrom.bottom}px` } : undefined"
        aria-label="Bhakti Sagar"
      >
        <SagarScene
          ref="scene"
          :base="lineBase"
          :landed="landed"
          :named="dive.prompt.value?.kind !== 'number'"
          :secret="secretLokas"
          :diver-y="diverY"
          @depth="depth = $event"
          @cross="crossed"
        >
          <SagarDiver />
          <template #word>
            <Transition name="sagar-word">
              <span v-if="dive.phase.value === 'sinking' && last?.points" class="sagar-word" aria-hidden="true">{{ last.answer }}</span>
            </Transition>
          </template>
        </SagarScene>

        <div v-if="veiled" class="sagar-veil" aria-hidden="true" @animationend="veiled = false" />
        <Transition name="sagar-fade">
          <div v-if="diving" class="sagar-shade" aria-hidden="true" />
        </Transition>

        <Transition name="sagar-fade">
          <div v-if="diving" class="sagar-hud">
            <NuxtLink to="/play" class="sagar-icon tap-target" aria-label="Leave the dive"><IconX class="h-5 w-5" aria-hidden="true" /></NuxtLink>
            <SagarDepth :at="() => depth" :secret="secretLokas" />
            <button
              type="button"
              class="sagar-icon tap-target"
              :aria-label="sound.muted.value ? 'Turn game sounds on' : 'Mute game sounds'"
              :aria-pressed="!sound.muted.value"
              @pointerdown.prevent
              @click="sound.toggle"
            >
              <component :is="sound.muted.value ? IconVolumeOff : IconVolume" class="h-5 w-5" aria-hidden="true" />
            </button>
            <SagarDrops
              class="sagar-hud-drops"
              :drops="drops"
              :open="drops[dive.index.value] == null ? dive.index.value : -1"
              :label="`Prompt ${dive.index.value + 1} of ${SAGAR_PROMPTS_PER_DIVE}`"
            />
          </div>
        </Transition>

        <Transition name="sagar-fade">
          <div v-if="dive.phase.value === 'intro'" class="sagar-intro">
            <p class="sagar-title" aria-hidden="true">Bhakt<span class="sagar-title-i">ı<NectarIcon size="0.3em" /></span> Sagar</p>
            <p class="sagar-tagline">Seven prompts, 25 seconds each.<br>The rarer your answer, the deeper you go.</p>
            <div class="sagar-foot">
              <button type="button" class="sagar-button" :disabled="!ready" @click="begin">
                {{ unlimited ? `Begin dive #${endless.dives + 1}` : playDay.isArchive ? 'Begin this dive' : 'Begin today’s dive' }}
                <IconChevronDown class="sagar-nudge h-5 w-5" aria-hidden="true" />
              </button>
              <p v-if="unlimited" class="sagar-note">
                Unlimited: dive as often as you like.<template v-if="endless.best"> Your deepest is {{ sagarDepth(endless.best) }}.</template>
              </p>
              <p v-else class="sagar-note">The clock keeps going if you leave.</p>
            </div>
          </div>
        </Transition>

        <Transition name="sagar-fade">
          <div v-if="dive.phase.value === 'countdown'" class="sagar-top sagar-countdown" role="status">
            <p class="sagar-label">Your clock starts in</p>
            <span :key="dive.countdown.value">{{ dive.countdown.value }}</span>
          </div>
        </Transition>

        <Transition name="sagar-fade">
          <div v-if="dive.phase.value === 'answer' && dive.prompt.value" :key="dive.index.value" class="sagar-top">
            <p class="sagar-label">{{ SAGAR_CATEGORY_LABELS[dive.prompt.value.category] }}</p>
            <p class="sagar-ask">
              <template v-for="(word, i) in dive.prompt.value.ask.split(' ')" :key="i"><span :style="{ animationDelay: `${i * 38}ms` }">{{ word }}</span>{{ ' ' }}</template>
            </p>
          </div>
        </Transition>

        <!-- Always on the page, only hidden, so a tap on Begin can open the phone's keyboard straight away. -->
        <form
          class="sagar-dock"
          :class="{ 'sagar-dock-hidden': dive.phase.value !== 'answer' }"
          autocomplete="off"
          @submit.prevent="submit"
        >
          <p id="sagar-message" class="sagar-message" role="status">{{ dive.message.value }}</p>
          <div class="sagar-bar" :class="{ 'sagar-shake': shaking, 'sagar-bar-hurry': hurry }" @animationend="shaking = false">
            <span class="sagar-clock" role="timer">
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="21" /><circle cx="24" cy="24" r="21" class="sagar-clock-left" pathLength="100" :style="{ strokeDashoffset: 100 - dive.msLeft.value / (SAGAR_SECONDS * 10) }" />
              </svg>
              {{ secondsLeft }}<span class="sr-only"> seconds left</span>
            </span>
            <input
              id="sagar-answer"
              ref="input"
              v-model="typed"
              type="text"
              class="sagar-input"
              :aria-label="dive.phase.value === 'answer' ? dive.prompt.value?.ask : 'Your answer'"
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
        </form>

        <Transition name="sagar-fade">
          <div v-if="dive.phase.value === 'reveal' && last" class="sagar-top sagar-result" role="status">
            <p v-if="last.answer" class="sagar-result-answer">“{{ last.answer }}”</p>
            <template v-if="last.points && lastTier">
              <p class="sagar-points" :style="{ color: lastTier.color }">+{{ last.points }}</p>
              <p v-if="lastPrompt?.kind === 'list'" class="sagar-tier" :style="{ color: lastTier.color }">{{ lastTier.name }}</p>
              <p class="sagar-line">{{ lastPrompt?.kind === 'number' ? NUMBER_LINES[lastTier.id] : lastTier.line }}</p>
            </template>
            <template v-else>
              <p class="sagar-points text-white/80">+0</p>
              <p class="sagar-line">{{ last.answer ? 'Too far out to sink.' : 'Time’s up. You stay where you are.' }}</p>
            </template>
            <p v-if="lastPrompt?.kind === 'number'" class="sagar-line">
              <strong>{{ sagarNumberLabel(lastPrompt, lastPrompt.answer) }}.</strong> {{ lastPrompt.note }}
            </p>
            <p v-if="newLoka" class="sagar-line sagar-arrived">
              <!-- The next screen says what Akshardham is, and its doors need the room here. -->
              <template v-if="newLoka === SAGAR_LOKAS.at(-1)"><strong>You have reached Akshardham.</strong></template>
              <template v-else><strong>You are in {{ newLoka.name }}.</strong> {{ newLoka.line }}</template>
            </p>
          </div>
        </Transition>
        <Transition name="sagar-fade">
          <div v-if="dive.phase.value === 'reveal'" class="sagar-foot">
            <button ref="nextButton" type="button" class="sagar-button" @pointerdown.prevent @click="goOn">
              {{ dive.complete.value ? 'See your dive' : 'Go deeper' }}
              <IconChevronDown v-if="!dive.complete.value" class="sagar-nudge h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </Transition>

        <template v-if="dive.phase.value === 'done'">
          <div class="sagar-shade" aria-hidden="true" />
          <div class="sagar-top sagar-result sagar-done">
            <p class="sagar-label">{{ unlimited ? `Unlimited dive #${endless.dives}` : playDay.isArchive ? playDay.label : 'Today’s dive' }}</p>
            <p class="sagar-points text-[#ffe08a]">{{ sagarDepth(dive.score.value) }}</p>
            <p class="sagar-tier text-[#ffe08a]">{{ finalLoka.name }}</p>
            <p v-if="finalLoka === SAGAR_LOKAS.at(-1)" class="sagar-line">{{ finalLoka.line }}</p>
            <p class="sagar-line">{{ dive.score.value }} of {{ SAGAR_MAX_SCORE }} points<template v-if="unlimited && newBest"> · your deepest yet</template></p>
            <SagarDrops class="mt-4 justify-center" :drops="drops" :size="26" label="How full each answer’s drop is" />
          </div>
          <div class="sagar-foot flex flex-wrap justify-center gap-2.5">
            <button type="button" class="sagar-button" @click="shareResult">{{ shareCopied ? 'Copied!' : 'Share' }}</button>
            <button v-if="unlimited" type="button" class="sagar-button sagar-button-quiet" @click="begin">Dive again</button>
            <NuxtLink v-else :to="UNLIMITED" class="sagar-button sagar-button-quiet">Play unlimited</NuxtLink>
          </div>
        </template>
      </section>
    </div>

    <div class="mx-auto max-w-lg px-4">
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
                  <template v-if="item.tier">{{ item.tier.emoji }} <template v-if="item.prompt.kind === 'list'">{{ item.tier.name }} · </template></template>{{ item.result.points }}
                </span>
              </p>
              <p v-if="item.prompt.kind === 'number'" class="mt-1 text-sm">
                <strong>{{ sagarNumberLabel(item.prompt, item.prompt.answer) }}.</strong> {{ item.prompt.note }}
              </p>
              <p v-else-if="item.result.tier !== 'rarest'" class="mt-1 text-sm">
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
            <li>On the way down you pass through the fourteen lokas, from Patal to Satyalok, 500 m each. Seven perfect answers bring you to Akshardham, beyond them all, where Purshottam Narayan resides.</li>
            <li>The clock keeps going if you leave, so start when you have a few minutes.</li>
            <li>The daily dive is the same for everyone and counts for the leaderboard. Unlimited is for practice.</li>
          </ul>
          <ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
            <li v-for="tier in SAGAR_TIERS" :key="tier.id" class="flex justify-between gap-2">
              <span>{{ tier.emoji }} {{ tier.name }}</span><span class="tabular-nums">{{ tier.points }}</span>
            </li>
          </ul>
          <ol class="mt-3 grid grid-flow-col grid-cols-2 grid-rows-8 gap-x-4 gap-y-1 border-t border-[hsl(var(--border))] pt-3">
            <li v-for="loka in SAGAR_LOKAS" :key="loka.name" class="flex justify-between gap-2">
              <span>{{ loka.name }}</span><span class="tabular-nums">{{ loka.from.toLocaleString('en-GB') }} m</span>
            </li>
          </ol>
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
import { IconCalendar, IconChevronDown, IconInfinity, IconVolume, IconVolumeOff, IconX } from '@tabler/icons-vue'
import type SagarScene from '~/components/SagarScene.vue'
import { formatElapsed } from '~/composables/useGameTimer'
import { SAGAR_CATEGORY_LABELS } from '~/data/bhaktiSagar'
import {
  deepestSagarAnswers, judgeSagarGuess, pickSagarDive, pickUnlimitedDive, SAGAR_MAX_SCORE, SAGAR_PROMPTS_PER_DIVE, SAGAR_SECONDS,
  SAGAR_TIERS, sagarNumberLabel, sagarTier, type SagarTierId
} from '~/utils/bhaktiSagar'
import { SAGAR_LOKAS, SAGAR_METRES_PER_POINT, sagarDepth, sagarLoka } from '~/utils/bhaktiSagarDepth'
import { ukDateId } from '~/utils/gameDay'

definePageMeta({ key: route => route.fullPath })

const DAILY = '/play/bhakti-sagar'
const UNLIMITED = { path: DAILY, query: { mode: 'unlimited' } }
const ENDLESS_KEY = 'bhakti-sagar-unlimited'
/** Number prompts are about closeness, not rarity, so they get their own words. */
const NUMBER_LINES: Partial<Record<SagarTierId, string>> = {
  rarest: 'Exactly right.',
  uncommon: 'So close.',
  known: 'Not far off.',
  common: 'In the right part of town.',
  everyone: 'A fair way out, but it counts.'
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
const nextButton = ref<HTMLButtonElement | null>(null)
const slot = ref<HTMLElement | null>(null)
const scene = ref<InstanceType<typeof SagarScene> | null>(null)
/** The scene on the page between dives, and over the whole screen during one. */
const restHeight = ref(0)
const diveHeight = ref(0)
const diveTop = ref(0)
/** How far the resting scene was from the top and bottom of the screen, so a dive opens out from there. */
const openFrom = ref({ top: 0, bottom: 0 })
/** Covers the cut from the bottom of one dive to the top of the next. */
const veiled = ref(false)
const { submitted, markSubmitted } = useDailySubmitFlag('bhakti-sagar')
const submitting = ref(false)
const submitError = ref('')

const resting = computed(() => dive.phase.value === 'intro' || dive.phase.value === 'done')
const diving = computed(() => ready.value && !resting.value)
/** The diver rests between the words at the top and whatever is docked at the bottom. */
const diverY = computed(() => {
  if (diving.value) return diveHeight.value * 0.6
  return (restHeight.value || 640) * (dive.phase.value === 'done' ? 0.66 : 0.75)
})
const secondsLeft = computed(() => Math.ceil(dive.msLeft.value / 1000))
const hurry = computed(() => dive.phase.value === 'answer' && secondsLeft.value <= 5)
const last = computed(() => dive.results.value.at(-1) || null)
const lastPrompt = computed(() => dive.prompts.value[dive.results.value.length - 1] || null)
const lastTier = computed(() => sagarTier(last.value?.tier))
const lineBase = computed(() => {
  if (dive.phase.value === 'answer') return dive.score.value * SAGAR_METRES_PER_POINT
  if (dive.phase.value === 'sinking' || dive.phase.value === 'reveal') return (dive.score.value - (last.value?.points || 0)) * SAGAR_METRES_PER_POINT
  return null
})
const landed = computed(() => dive.phase.value === 'reveal' ? last.value?.tier ?? null : null)
/** Lokas the open prompt would take as an answer, so the scene does not give them away. */
const secretLokas = computed(() => {
  const prompt = dive.phase.value === 'answer' ? dive.prompt.value : null
  if (prompt?.kind !== 'list') return []
  return SAGAR_LOKAS.map(loka => loka.name).filter(name => judgeSagarGuess(prompt, name).status === 'hit')
})
const finalLoka = computed(() => sagarLoka(dive.score.value * SAGAR_METRES_PER_POINT))
/** The loka just reached, or null when the last answer stayed in the same one. */
const newLoka = computed(() => {
  const before = sagarLoka((dive.score.value - (last.value?.points || 0)) * SAGAR_METRES_PER_POINT)
  return dive.results.value.length === 1 || finalLoka.value !== before ? finalLoka.value : null
})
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

/** Points for each prompt, null until the camera has shown them. */
const drops = computed(() => Array.from({ length: SAGAR_PROMPTS_PER_DIVE }, (_, i) => {
  const shown = dive.results.value.length - (dive.phase.value === 'sinking' ? 1 : 0)
  return i < shown ? dive.results.value[i]!.points : null
}))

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
  // The button is still there for a moment as it fades, so a double tap must not start over.
  if (playedElsewhere.value || !resting.value) return
  newBest.value = false
  typed.value = ''
  sound.unlock()
  sound.play('splash')
  veiled.value = dive.phase.value === 'done'
  const at = slot.value?.getBoundingClientRect()
  openFrom.value = { top: Math.max(0, Math.round(at?.top ?? 0)), bottom: Math.max(0, Math.round(window.innerHeight - (at?.bottom ?? 0))) }
  dive.begin()
  focusInput(false)
  scene.value?.jump(null)
  scene.value?.nudge(at?.top ?? 0)
  void scene.value?.sink(0)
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
}

function crossed(line: number) {
  sound.play('depth', line)
  sound.buzz(8)
}

watch(dive.phase, async (phase) => {
  if (phase === 'answer') typed.value = ''
  if (phase !== 'sinking') return
  // Puts a phone's keyboard away, so the whole screen is there for the fall.
  input.value?.blur()
  const points = last.value?.points || 0
  if (points) sound.play('splash')
  else sound.play('lose')
  await scene.value?.sink(dive.score.value * SAGAR_METRES_PER_POINT)
  if (dive.phase.value !== 'sinking') return
  if (last.value?.tier === 'rarest') {
    sound.play('rarest')
    sound.buzz([20, 40, 20, 40, 60])
  }
  revealedAt = Date.now()
  dive.settle()
  // So a keyboard player can press Return to go on.
  await nextTick()
  nextButton.value?.focus({ preventScroll: true })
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
    `I reached ${finalLoka.value.name}, ${sagarDepth(dive.score.value)} deep 🛕`,
    '',
    emojiRow.value,
    '',
    `Dive in: ${window.location.origin}${DAILY}`
  ].join('\n'))
}

/** Fits the scene under the page's bars between dives, and to whatever a phone's keyboard leaves during one. */
function fit() {
  const view = window.visualViewport
  const tall = view?.height || window.innerHeight
  diveHeight.value = Math.round(Math.max(270, tall))
  diveTop.value = Math.round(view?.offsetTop || 0)
  if (diving.value || !slot.value) return
  const above = slot.value.getBoundingClientRect().top + window.scrollY
  // After a dive, a little of the answers shows underneath.
  restHeight.value = Math.round(Math.min(880, Math.max(480, tall - above - (dive.phase.value === 'done' ? 64 : 0))))
}
watch(diving, (now) => {
  if (!now) {
    window.scrollTo(0, 0)
    fit()
    scene.value?.nudge(-(slot.value?.getBoundingClientRect().top ?? 0))
  } else fit()
}, { flush: 'post' })
// The page behind must not scroll while a dive covers it.
useHead({ bodyAttrs: { class: computed(() => diving.value ? 'overflow-hidden' : '') } })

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
  window.visualViewport?.addEventListener('scroll', fit)
  window.addEventListener('resize', fit)
  dive.load()
  ready.value = true
  await nextTick()
  if (dive.phase.value !== 'intro') scene.value?.jump(dive.score.value * SAGAR_METRES_PER_POINT)
})
onUnmounted(() => {
  window.visualViewport?.removeEventListener('resize', fit)
  window.visualViewport?.removeEventListener('scroll', fit)
  window.removeEventListener('resize', fit)
})

usePageSeo('Bhakti Sagar', 'Name something, and the rarer your answer the deeper you sink. A daily satsang game from the Woolwich mandir, with unlimited dives to practise.')
</script>

<style scoped>
.sagar-slot {
  height: calc(100svh - 53px);
  min-height: 480px;
  background: #1d1150;
}
.sagar-stage {
  position: relative;
  height: 100%;
  overflow: hidden;
  color: #fff;
  background: #1d1150;
  isolation: isolate;
}
.sagar-stage-dive {
  position: fixed;
  inset-inline: 0;
  z-index: 60;
  overscroll-behavior: none;
  animation: sagar-open 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
.sagar-veil {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: #120a35;
  animation: sagar-lift 0.7s ease-out forwards;
}
/* Keeps the words at the top readable over whatever is drifting past. */
.sagar-shade {
  position: absolute;
  inset: 0 0 auto;
  z-index: 1;
  height: 56%;
  background: linear-gradient(rgba(13, 7, 52, 0.9), rgba(13, 7, 52, 0.66) 48%, transparent);
  pointer-events: none;
}
.sagar-hud {
  position: absolute;
  inset: 0 0 auto;
  z-index: 3;
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: start;
  max-width: 1080px;
  margin-inline: auto;
  padding: calc(12px + env(safe-area-inset-top, 0px)) 14px 0;
}
.sagar-hud-drops {
  grid-column: 1 / -1;
  justify-content: center;
  margin-top: 10px;
}
.sagar-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  transition: background 0.2s ease;
}
.sagar-icon:hover {
  background: rgba(255, 255, 255, 0.2);
}
.sagar-intro {
  position: absolute;
  inset: 0;
  z-index: 2;
  text-align: center;
  pointer-events: none;
}
.sagar-title {
  margin-top: clamp(14px, 4.5vh, 40px);
  font-size: clamp(2.625rem, 12vw, 4.25rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.035em;
  text-shadow: 0 4px 30px rgba(29, 10, 70, 0.55);
}
/* The dot of the i is the drop from the Bhaktiras logo. */
.sagar-title-i {
  position: relative;
}
.sagar-title-i svg {
  position: absolute;
  top: 0.09em;
  left: 50%;
  color: #fdc500;
  transform: translateX(-50%);
  animation: sagar-dot 1s cubic-bezier(0.3, 1.5, 0.5, 1) 0.25s backwards;
}
.sagar-tagline {
  margin-top: 12px;
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.45;
  text-shadow: 0 1px 12px rgba(29, 10, 70, 0.9);
}
.sagar-foot {
  position: absolute;
  inset: auto 14px calc(22px + env(safe-area-inset-bottom, 0px));
  z-index: 3;
  text-align: center;
  pointer-events: auto;
}
.sagar-note {
  margin-top: 10px;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.88);
  text-shadow: 0 1px 8px rgba(13, 7, 52, 0.9);
}
.sagar-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 54px;
  padding: 0 30px;
  border-radius: 9999px;
  background: linear-gradient(#ffe384, #fdc500 60%, #f5ae00);
  color: #2f0a4d;
  font-size: 1.0625rem;
  font-weight: 700;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 10px 40px -8px rgba(253, 197, 0, 0.6);
  touch-action: manipulation;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
}
.sagar-button:hover {
  transform: translateY(-2px);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 16px 48px -8px rgba(253, 197, 0, 0.8);
}
.sagar-button:active {
  transform: scale(0.97);
}
.sagar-button:focus-visible,
.sagar-icon:focus-visible,
.sagar-send:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}
.sagar-button:disabled {
  opacity: 0.6;
}
.sagar-button-quiet,
.sagar-button-quiet:hover {
  background: rgba(20, 11, 66, 0.86);
  color: #fff;
  box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.55);
}
.sagar-nudge {
  margin-right: -6px;
  animation: sagar-nudge 1.1s ease-in-out infinite alternate;
}
/* Everything that takes its turn under the depth: the countdown, the question and the result. */
.sagar-top {
  position: absolute;
  inset: calc(112px + env(safe-area-inset-top, 0px)) 30px auto;
  z-index: 2;
  max-width: 600px;
  margin-inline: auto;
  text-align: center;
}
.sagar-label {
  color: #ffd76a;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
.sagar-ask {
  margin-top: 8px;
  font-size: clamp(1.5rem, 6.4vw, 2.25rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.015em;
  text-wrap: balance;
}
.sagar-ask span {
  display: inline-block;
  animation: sagar-rise 0.55s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}
.sagar-countdown span {
  display: block;
  font-size: 7rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.04em;
  color: #fff;
  animation: sagar-count 1s cubic-bezier(0.16, 1, 0.3, 1);
}
.sagar-dock {
  position: absolute;
  inset: auto 14px calc(16px + env(safe-area-inset-bottom, 0px));
  z-index: 3;
  max-width: 540px;
  margin-inline: auto;
}
/* Only here, or it would be seen fading away as the page loads. */
.sagar-stage-dive .sagar-dock {
  transition: opacity 0.3s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.sagar-dock-hidden {
  opacity: 0;
  transform: translateY(28px);
  pointer-events: none;
}
.sagar-message {
  min-height: 1.5rem;
  margin-bottom: 8px;
  text-align: center;
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.5rem;
  color: #ffd9d2;
  text-shadow: 0 1px 10px rgba(13, 7, 52, 1), 0 0 3px rgba(13, 7, 52, 0.9);
}
.sagar-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 64px;
  padding: 0 7px;
  border-radius: 9999px;
  background: rgba(15, 8, 56, 0.84);
  box-shadow: inset 0 0 0 1.5px rgba(255, 215, 106, 0.55), 0 14px 44px -12px rgba(5, 2, 25, 0.9);
  transition: box-shadow 0.3s ease;
}
.sagar-bar:focus-within {
  box-shadow: inset 0 0 0 2px #fdc500, 0 0 34px -4px rgba(253, 197, 0, 0.45), 0 14px 44px -12px rgba(5, 2, 25, 0.9);
}
.sagar-bar-hurry,
.sagar-bar-hurry:focus-within {
  box-shadow: inset 0 0 0 2px #ff7a6b, 0 0 34px -4px rgba(255, 110, 95, 0.6);
}
.sagar-clock {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 50px;
  height: 50px;
  font-size: 1.125rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.sagar-clock svg {
  position: absolute;
  inset: 0;
  fill: none;
  stroke: rgba(255, 255, 255, 0.16);
  stroke-width: 3.5;
  transform: rotate(-90deg);
}
.sagar-clock-left {
  stroke: #fdc500;
  stroke-dasharray: 100;
  stroke-linecap: round;
}
.sagar-bar-hurry .sagar-clock {
  color: #ffb3a8;
  animation: sagar-beat 1s ease-in-out infinite;
}
.sagar-bar-hurry .sagar-clock-left {
  stroke: #ff7a6b;
}
.sagar-input {
  min-width: 0;
  height: 100%;
  flex: 1;
  background: transparent;
  color: #fff;
  font-size: 1.1875rem;
  font-weight: 600;
  caret-color: #fdc500;
}
.sagar-input::placeholder {
  color: rgba(255, 255, 255, 0.62);
  font-weight: 500;
}
.sagar-input::selection {
  background: #fdc500;
  color: #2f0a4d;
}
.sagar-input:focus {
  outline: none;
}
.sagar-send {
  flex: none;
  height: 50px;
  padding: 0 24px;
  border-radius: 9999px;
  background: linear-gradient(#ffe384, #fdc500 60%, #f5ae00);
  color: #2f0a4d;
  font-weight: 700;
  touch-action: manipulation;
  transition: transform 0.2s ease;
}
.sagar-send:active {
  transform: scale(0.94);
}
.sagar-shake {
  animation: sagar-shake 0.4s ease;
}
/* The answer goes down with the diver. */
.sagar-word {
  position: absolute;
  top: 34px;
  left: 0;
  max-width: 100vw;
  padding: 20px 28px;
  overflow: hidden;
  color: #ffe08a;
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: 0 0 22px rgba(253, 197, 0, 0.75), 0 1px 8px rgba(13, 7, 52, 0.9);
  transform: translateX(-50%);
}
.sagar-result > * {
  animation: sagar-rise 0.6s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}
.sagar-result > :nth-child(2) { animation-delay: 0.06s; }
.sagar-result > :nth-child(3) { animation-delay: 0.14s; }
.sagar-result > :nth-child(4) { animation-delay: 0.22s; }
.sagar-result > :nth-child(n + 5) { animation-delay: 0.3s; }
.sagar-result-answer {
  font-size: 1.25rem;
  font-weight: 600;
}
.sagar-points {
  font-size: clamp(4.5rem, 21vw, 6.5rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 60px currentColor;
}
.sagar-tier {
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.sagar-line {
  max-width: 25rem;
  margin: 8px auto 0;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.45;
  text-wrap: balance;
}
.sagar-line strong {
  color: #ffe08a;
}
.sagar-done {
  top: clamp(20px, 5vh, 48px);
}
.sagar-done .sagar-points {
  font-size: clamp(3.75rem, 17vw, 5.5rem);
}
/* A phone with its keyboard open. The header still names the loka. */
.sagar-short :deep(.sagar-loka span) {
  display: none;
}
.sagar-short .sagar-hud {
  padding-top: calc(6px + env(safe-area-inset-top, 0px));
}
.sagar-short .sagar-hud-drops {
  margin-top: 5px;
}
.sagar-short .sagar-top {
  top: calc(80px + env(safe-area-inset-top, 0px));
}
.sagar-short .sagar-ask {
  margin-top: 3px;
  font-size: 1.25rem;
}
.sagar-short .sagar-countdown span {
  font-size: 4rem;
}
.sagar-short .sagar-dock {
  bottom: 8px;
}
.sagar-short .sagar-message {
  margin-bottom: 3px;
}
.sagar-short .sagar-bar {
  height: 58px;
}
.sagar-short .sagar-points {
  font-size: 3.25rem;
}
.sagar-fade-enter-active {
  transition: opacity 0.35s ease;
}
.sagar-fade-leave-active {
  transition: opacity 0.18s ease;
}
.sagar-fade-enter-from,
.sagar-fade-leave-to {
  opacity: 0;
}
.sagar-word-enter-active {
  transition: opacity 0.3s ease, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
}
.sagar-word-leave-active {
  transition: opacity 0.25s ease, transform 0.35s ease-in;
}
.sagar-word-enter-from {
  opacity: 0;
  transform: translate(-50%, 150px) scale(0.9);
}
.sagar-word-leave-to {
  opacity: 0;
  transform: translate(-50%, -70px) scale(0.8);
}
@keyframes sagar-open {
  from { clip-path: inset(var(--open-top, 0) 0 var(--open-bottom, 0)); }
  to { clip-path: inset(0); }
}
@keyframes sagar-lift {
  to { opacity: 0; }
}
@keyframes sagar-rise {
  from { opacity: 0; transform: translateY(18px); }
}
@keyframes sagar-dot {
  from { opacity: 0; transform: translate(-50%, -60px); }
}
@keyframes sagar-nudge {
  to { transform: translateY(4px); }
}
@keyframes sagar-count {
  from { opacity: 0; transform: scale(1.9); }
  40% { opacity: 1; }
}
@keyframes sagar-beat {
  50% { transform: scale(1.12); }
}
@keyframes sagar-shake {
  20%, 60% { transform: translateX(-8px); }
  40%, 80% { transform: translateX(8px); }
}
@media (prefers-reduced-motion: reduce) {
  .sagar-stage,
  .sagar-stage * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
