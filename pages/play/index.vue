<template>
  <div class="min-h-screen bg-[hsl(var(--background))] pb-24 pt-8 md:pt-12 px-4">
    <div class="max-w-3xl mx-auto">
      <PageHeader
        title="Games"
        subtitle="Daily puzzles to test your satsang knowledge."
      />

      <section
        v-if="isLoggedIn"
        class="mx-auto mt-8 max-w-xl overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 shadow-[0_12px_35px_-20px_rgba(234,88,12,0.45)]"
      >
        <div class="flex items-center gap-4 p-5">
          <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-50 to-orange-100 ring-1 ring-orange-200">
            <FlameIcon class="h-9 w-9" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">Your streak</p>
            <p class="mt-1 font-display text-3xl font-bold text-[hsl(var(--primary))]">
              {{ streak?.currentStreak ?? (streakLoading ? '…' : 1) }}
              <span class="font-sans text-sm font-semibold text-[hsl(var(--muted-foreground))]">
                day{{ streak?.currentStreak === 1 ? '' : 's' }}
              </span>
            </p>
            <p class="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Play a game every day to keep it alive.</p>
          </div>
        </div>
        <div
          v-if="restartNotice"
          class="border-t border-orange-200/70 bg-white/70 px-5 py-3"
          role="status"
        >
          <p class="text-sm leading-snug text-[hsl(var(--primary))]">
            Your {{ restartNotice.previousStreak }}-day streak ended after a missed day. It has restarted from day 1 — keep going!
          </p>
          <button
            type="button"
            class="mt-2 text-xs font-semibold text-orange-800 underline underline-offset-2 hover:text-orange-950"
            @click="dismissRestartNotice"
          >
            Got it
          </button>
        </div>
        <NuxtLink
          to="/play/streaks"
          class="flex items-center justify-between border-t border-orange-200/70 bg-white/55 px-5 py-3 text-sm font-semibold text-[hsl(var(--primary))] hover:bg-white/80"
        >
          View streak leaderboard
          <IconArrowRight class="h-4 w-4" />
        </NuxtLink>
        <NuxtLink
          to="/play/achievements"
          class="flex items-center justify-between border-t border-orange-200/70 bg-white/55 px-5 py-3 text-sm font-semibold text-[hsl(var(--primary))] hover:bg-white/80"
        >
          View achievements
          <IconArrowRight class="h-4 w-4" />
        </NuxtLink>
      </section>
      <p v-else class="mt-7 text-center text-sm text-[hsl(var(--muted-foreground))]">
        <NuxtLink to="/login?redirect=/play" class="font-semibold text-[hsl(var(--golden-900))] underline">Sign in</NuxtLink>
        to start a daily Games streak.
      </p>

      <div class="mt-8">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-base font-semibold">Today’s puzzles</h2>
          <p class="text-sm tabular-nums text-[hsl(var(--muted-foreground))]">
            <template v-if="dailyDoneCount === dailyGames.length">All {{ dailyGames.length }} done — see you tomorrow</template>
            <template v-else><span class="font-semibold text-[hsl(var(--primary))]">{{ dailyDoneCount }}</span> of {{ dailyGames.length }} done</template>
          </p>
        </div>
        <div class="mt-2 grid gap-1" :style="{ gridTemplateColumns: `repeat(${dailyGames.length}, minmax(0, 1fr))` }" aria-hidden="true">
          <span
            v-for="slug in dailyGames"
            :key="slug"
            class="h-1.5 rounded-full transition-colors"
            :class="done[slug] ? 'bg-[hsl(var(--golden-500))]' : 'bg-[hsl(var(--muted))]'"
          />
        </div>
      </div>

      <ul class="mt-4 divide-y divide-[hsl(var(--golden-200))] overflow-hidden rounded-2xl border border-[hsl(var(--golden-200))] bg-[hsl(var(--card))] shadow-[0_18px_40px_-32px_rgba(61,0,102,0.55)]">
        <li v-for="game in games" :key="game.slug">
          <NuxtLink
            :to="game.href"
            class="flex items-center gap-3 px-3 py-4 transition-colors hover:bg-[hsl(var(--golden-50))] active:bg-[hsl(var(--golden-100))] sm:gap-4 sm:px-5"
            :class="done[game.slug] ? 'bg-emerald-50/60 hover:bg-emerald-50' : ''"
          >
            <div
              class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl shadow-sm ring-1 ring-[hsl(var(--golden-200))] sm:h-16 sm:w-16"
              :class="game.tile"
            >
              <component :is="game.icon" class="h-7 w-7 sm:h-8 sm:w-8" stroke-width="1.9" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 class="font-display text-base font-bold text-[hsl(var(--primary))] sm:text-lg">
                  <RasRaniTitle v-if="game.slug === 'ras-rani'" honey />
                  <template v-else>{{ game.title }}</template>
                </h3>
                <span
                  v-if="done[game.slug]"
                  class="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700"
                >
                  <IconCheck class="h-3 w-3" stroke-width="3" />
                  Done today
                </span>
              </div>
              <p class="mt-0.5 line-clamp-2 text-sm leading-snug text-[hsl(var(--muted-foreground))]">
                {{ game.description }}
              </p>
              <p
                v-if="done[game.slug]"
                class="mt-1.5 text-xs font-semibold text-emerald-700"
              >
                {{ resultLine(game.slug) }}
              </p>
            </div>

            <span
              class="shrink-0 rounded-full px-4 py-2 text-sm font-bold sm:px-5"
              :class="done[game.slug]
                ? 'bg-white text-[hsl(var(--primary))] ring-1 ring-inset ring-[hsl(var(--golden-200))]'
                : 'bg-[hsl(var(--primary))] text-white shadow-sm'"
            >
              {{ done[game.slug] ? 'Results' : 'Play' }}
            </span>
          </NuxtLink>
        </li>
      </ul>

      <section class="mt-10 rounded-2xl border border-[hsl(var(--golden-200))] bg-[hsl(var(--card))] p-4 sm:p-5">
        <h2 class="font-display text-lg font-bold text-[hsl(var(--primary))]">Missed a day?</h2>
        <p class="mt-0.5 text-sm text-[hsl(var(--muted-foreground))]">
          Play any puzzle from the last week, just for fun. Missed days do not count for the leaderboard, crowns or streaks.
        </p>
        <div class="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Missed day">
          <button
            v-for="day in missedDays"
            :key="day.id"
            type="button"
            role="tab"
            :aria-selected="day.id === missedDay"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold"
            :class="day.id === missedDay ? 'bg-[hsl(var(--primary))] text-white' : 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'"
            @click="missedDay = day.id"
          >
            {{ day.short }}
          </button>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <NuxtLink
            v-for="game in games"
            :key="game.slug"
            :to="{ path: game.href, query: { day: missedDay } }"
            class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ring-1 ring-[hsl(var(--golden-200))] hover:bg-[hsl(var(--golden-50))]"
          >
            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg" :class="game.tile">
              <component :is="game.icon" class="h-4 w-4" stroke-width="2" />
            </span>
            <span class="truncate text-[hsl(var(--primary))]">{{ game.title }}</span>
          </NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import {
  IconGrid3x3,
  IconTypography,
  IconChartBar,
  IconArrowRight,
  IconCheck,
  IconCirclesRelation,
  IconSun,
  IconRipple
} from '@tabler/icons-vue'
import NectarIcon from '~/components/NectarIcon.vue'
import { missedDayIds, playDayLabel } from '~/composables/usePlayDay'

import { DAILY_PLAY_GAMES, type PlayGameSlug } from '~/utils/playCompletion'

const auth = useAuth()
const isLoggedIn = computed(() => !!auth.user.value)
const { record: streak, recording: streakLoading, restartNotice, dismissRestartNotice } = usePlayStreak()

const allGames: Array<{
  slug: PlayGameSlug
  title: string
  description: string
  icon: Component
  href: string
  /** Icon tile colours. The Play pill is the same for every game. */
  tile: string
  /** Prototype: listed only on the test site and in local dev. */
  testOnly?: boolean
}> = [
  { slug: 'wordle', title: 'Wordle', description: 'Guess the word in six tries — the timer pauses if you leave.', icon: IconTypography, href: '/play/wordle', tile: 'bg-emerald-100 text-emerald-700' },
  { slug: 'mini-crossword', title: 'Crossword', description: 'A quick Telegraph-style grid. Beat the clock.', icon: IconGrid3x3, href: '/play/crossword', tile: 'bg-sky-100 text-sky-700' },
  { slug: 'one-percent', title: '1% Club', description: 'Daily Vachnamrut climb from 90% to 1%. One wrong answer ends your run.', icon: IconChartBar, href: '/play/one-percent', tile: 'bg-orange-100 text-orange-700' },
  { slug: 'connections', title: 'Connections', description: 'Find four groups of four satsang-related words.', icon: IconCirclesRelation, href: '/play/connections', tile: 'bg-fuchsia-100 text-fuchsia-700' },
  { slug: 'surya-chandra', title: 'Surya Chandra', description: 'Suns and moons on a 6×6 grid. Three of each per row and column, never three in a line.', icon: IconSun, href: '/play/surya-chandra', tile: 'bg-amber-100 text-amber-800' },
  { slug: 'ras-rani', title: 'Ras Rani 🍯', description: 'One nectar drop per row, column and colour. Easy 7×7, Medium 8–9×9 and Difficult 10–11×11 rotate daily.', icon: NectarIcon, href: '/play/ras-rani', tile: 'bg-amber-100 text-amber-700' },
  { slug: 'bhakti-sagar', title: 'Bhakti Sagar', description: 'Name something, and the rarer your answer the deeper you sink. A new dive each day, plus unlimited.', icon: IconRipple, href: '/play/bhakti-sagar', tile: 'bg-cyan-100 text-cyan-800' },
]
const { isSectionVisible } = useSiteContent()
/** A game with its own switch under Content → Sections drops out when that is off. */
const games = computed(() => allGames.filter(game =>
  (!game.testOnly || showPrototypeGames()) && isSectionVisible(game.slug)))
const dailyGames = computed(() => DAILY_PLAY_GAMES.filter(slug => isSectionVisible(slug)))

const { done, results } = usePlayCompletion(allGames.map(g => g.slug))
const dailyDoneCount = computed(() => dailyGames.value.filter(slug => done.value[slug]).length)

const missedDays = missedDayIds().map((id, i) => ({
  id,
  short: i === 0 ? 'Yesterday' : playDayLabel(id).split(' ').slice(0, 2).join(' ')
}))
const missedDay = ref(missedDays[0]!.id)

function formatTime(ms: number) {
  const total = Math.round(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** What the player scored today, falling back to a nudge to return tomorrow. */
function resultLine(slug: PlayGameSlug) {
  const entry = results.value[slug]
  const parts: string[] = []
  if (entry?.detail) parts.push(entry.detail)
  else if (typeof entry?.score === 'number') parts.push(`Scored ${entry.score}`)
  if (typeof entry?.timeMs === 'number') parts.push(formatTime(entry.timeMs))
  return parts.length ? parts.join(' · ') : 'Come back tomorrow for a new challenge'
}

usePageSeo('Games', `Daily satsang games: ${games.value.map(game => game.title.replace(' 🍯', '')).join(', ')}.`)
</script>
