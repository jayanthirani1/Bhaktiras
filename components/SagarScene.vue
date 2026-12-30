<template>
  <div ref="root" class="sagar-scene">
    <div class="sagar-layers" aria-hidden="true">
      <div ref="sky" class="sagar-sky">
        <div class="sagar-stars" />
        <div class="sagar-sun" />
        <div class="sagar-haze" />
      </div>

      <!-- The surface, with the mandir afloat on it. -->
      <div ref="surfaceLayer" class="sagar-world">
        <div class="sagar-skyline" />
        <div class="sagar-temple"><div class="sagar-bob"><SagarTemple /></div></div>
      </div>

      <!-- The water starts see-through, so the bottom of the mandir shows below the line. -->
      <div ref="waterLayer" class="sagar-world">
        <div class="sagar-water" :style="{ height: `${worldY(BOTTOM_M) + 900}px` }" />
        <div class="sagar-glint" />
        <div v-for="beam in BEAMS" :key="beam.left" class="sagar-beam" :style="{ left: `${beam.left}%`, width: `${beam.width}px`, animationDelay: `-${beam.left / 9}s` }" />
        <svg class="sagar-wave" viewBox="0 0 1200 26" preserveAspectRatio="none"><path :d="WAVE" fill="#ffd9a0" opacity="0.5" /></svg>
        <svg class="sagar-wave sagar-wave-b" viewBox="0 0 1200 26" preserveAspectRatio="none"><path :d="WAVE" fill="#7c4a94" opacity="0.75" /></svg>
        <div v-for="lamp in LAMPS" :key="lamp" class="sagar-diya" :style="{ left: `${lamp}%`, animationDelay: `-${lamp / 20}s` }">
          <svg viewBox="0 0 34 34"><circle cx="17" cy="11" r="11" fill="#ffd76a" opacity="0.45" /><path d="M17 2q6 8 0 14q-6 -6 0 -14z" fill="#ffb02e" /><path d="M4 17h26q-3 11 -13 11T4 17z" fill="#7d3548" /><path d="M4 17h26l-1 4H5z" fill="#c8744f" /></svg>
        </div>
      </div>

      <!-- A drowned colonnade, far behind, so it slides past more slowly. -->
      <div ref="far" class="sagar-far" />

      <div ref="artLayer" class="sagar-world">
        <!-- The ghat: steps from the water's edge down to where the dive begins. -->
        <svg v-for="side in ['left', 'right']" :key="side" class="sagar-ghat" :class="`sagar-ghat-${side}`" viewBox="0 0 120 440" preserveAspectRatio="none">
          <g v-for="i in 8" :key="i">
            <rect x="0" :y="(i - 1) * 55" :width="126 - i * 14" height="55" :fill="i % 2 ? '#2b2a78' : '#252468'" />
            <rect x="0" :y="(i - 1) * 55" :width="126 - i * 14" height="3" fill="#ffcf7a" opacity="0.4" />
          </g>
        </svg>

        <div v-for="fish in FISH" :key="fish.m" class="sagar-swim" :class="{ 'sagar-swim-back': fish.back, 'sagar-swim-deep': fish.m > 2400 }" :style="{ top: `${worldY(fish.m)}px`, animationDuration: `${fish.seconds}s`, animationDelay: `-${fish.seconds * fish.start}s` }">
          <svg v-if="fish.kind === 'turtle'" viewBox="0 0 90 50" width="96" fill="currentColor">
            <path d="M22 34q-12 2 -16 12q12 2 22 -6zM60 36q4 10 14 12q2 -10 -6 -16zM68 20q8 -12 18 -6q6 8 -4 13q-8 3 -14 1zM10 32Q18 6 42 6T72 30Q42 42 10 32z" />
          </svg>
          <svg v-else-if="fish.kind === 'school'" viewBox="0 0 190 80" width="190" fill="currentColor">
            <path v-for="[x, y] in SCHOOL" :key="x" :transform="`translate(${x} ${y})`" d="M5 5Q1 1 0 1Q2 5 0 9Q1 9 5 5Q12 0 20 3Q24 5 20 7Q12 10 5 5z" />
          </svg>
          <svg v-else viewBox="0 0 70 34" :width="fish.size" fill="currentColor">
            <path d="M16 17Q4 4 1 6Q6 17 1 29Q5 30 16 17zM12 17Q30 0 54 9Q66 14 68 18Q60 28 44 28Q26 29 12 17z" />
          </svg>
        </div>

        <div v-for="lamp in HANGING" :key="lamp.m" class="sagar-hanging" :style="{ top: `${worldY(lamp.m)}px`, left: lamp.at, animationDelay: `-${lamp.m % 5}s` }">
          <svg viewBox="0 0 60 190" width="60"><path d="M30 0v132" stroke="#ffcf7a" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.6" /><path d="M12 150h36q-4 16 -18 16T12 150z" fill="#b8791c" /><path d="M12 150h36l-2 4H14z" fill="#ffd87a" /><path d="M30 166v9" stroke="#b8791c" stroke-width="3" /><path d="M30 128q7 11 0 21q-7 -10 0 -21z" fill="#ffd45c" /><path d="M30 137q3 6 0 11q-3 -5 0 -11z" fill="#fff6d0" /></svg>
        </div>

        <section v-for="mark in LANDMARKS" :key="mark.m" class="sagar-mark" :style="{ top: `${worldY(mark.m)}px`, '--stone': mark.stone, '--edge': mark.edge }">
          <svg v-if="mark.id === 'lotus'" viewBox="0 0 360 150" class="sagar-art">
            <g v-for="lotus in [[60, 74, 0.8], [180, 60, 1.25], [304, 78, 0.9]]" :key="lotus[0]" :transform="`translate(${lotus[0]} ${lotus[1]}) scale(${lotus[2]})`">
              <path d="M0 26V90" class="sagar-edge" stroke-width="3" /><ellipse cx="0" cy="28" rx="46" ry="7" class="sagar-stone" />
              <path d="M0 24Q-46 20 -42 -2Q-20 -4 0 24Q46 20 42 -2Q20 -4 0 24z" class="sagar-stone" /><path d="M0 24Q-34 6 -24 -18Q-6 -8 0 24Q34 6 24 -18Q6 -8 0 24z" class="sagar-stone sagar-line-art" /><path d="M0 24Q-15 0 0 -28Q15 0 0 24z" class="sagar-stone sagar-line-art" />
              <circle cx="0" cy="-4" r="16" fill="url(#sagar-lamp)" opacity="0.8" />
            </g>
          </svg>
          <svg v-else-if="mark.id === 'deepmala'" viewBox="0 0 360 190" class="sagar-art">
            <path d="M168 186L174 22h12l6 164zM140 186h80l-8 -14h-64z" class="sagar-stone" />
            <g v-for="row in 6" :key="row">
              <path :d="`M${180 - 22 - row * 11} ${20 + row * 24}h${44 + row * 22}`" class="sagar-edge" stroke-width="4" stroke-linecap="round" />
              <g v-for="lamp in row + 2" :key="lamp" class="sagar-flame" :style="{ animationDelay: `-${(row * lamp) % 5 / 3}s` }">
                <circle :cx="lampX(row, lamp)" :cy="11 + row * 24" r="13" fill="url(#sagar-lamp)" /><path :d="`M${lampX(row, lamp)} ${3 + row * 24}q5 7 0 13q-5 -6 0 -13z`" fill="#ffd45c" />
              </g>
            </g>
            <circle cx="180" cy="12" r="22" fill="url(#sagar-lamp)" /><path d="M180 0q7 10 0 20q-7 -10 0 -20z" fill="#ffe08a" />
          </svg>
          <svg v-else-if="mark.id === 'mandap'" viewBox="0 0 360 170" class="sagar-art">
            <path d="M8 18h344l8 -12H0zM8 18h344v10H8z" class="sagar-stone" /><path d="M14 23h334" stroke="#ffd45c" stroke-width="3" stroke-dasharray="0.1 9" stroke-linecap="round" opacity="0.7" />
            <path v-for="x in [16, 98, 180, 262, 344]" :key="x" :d="`M${x - 12} 28h24l-5 14h-14zM${x - 6} 42h12v106h-12zM${x - 12} 148h24v14h-24z`" class="sagar-stone" />
            <g v-for="x in [57, 139, 221, 303]" :key="`arch-${x}`"><path :d="`M${x - 35} 62Q${x - 30} 40 ${x - 12} 40Q${x} 28 ${x + 12} 40Q${x + 30} 40 ${x + 35} 62`" class="sagar-edge" stroke-width="3.5" /><path :d="`M${x} 36v24`" stroke="#ffcf7a" stroke-width="1.2" opacity="0.7" /><circle :cx="x" cy="70" r="20" fill="url(#sagar-lamp)" /><path :d="`M${x} 60q6 9 0 17q-6 -8 0 -17z`" fill="#ffd45c" /></g>
          </svg>
          <svg v-else viewBox="0 0 360 190" class="sagar-art">
            <g v-for="[x, size] in [[62, 0.55], [180, 1], [298, 0.55]]" :key="x" :transform="`translate(${x} 0) scale(${size})`">
              <g class="sagar-ghant">
                <path d="M0 -40V40" stroke="#ffcf7a" stroke-width="4" stroke-dasharray="8 4" opacity="0.6" /><path d="M-30 122q2 -20 6 -46q6 -36 24 -36t24 36q4 26 6 46l14 18H-44z" class="sagar-stone" /><path d="M-20 116q2 -52 14 -66q-10 28 -6 66z" fill="#ffd87a" opacity="0.45" /><path d="M-34 122h68M-29 100h58" stroke="#ffcf7a" stroke-width="2.5" opacity="0.7" /><circle cx="0" cy="149" r="9" fill="#ffcf7a" opacity="0.8" />
              </g>
            </g>
          </svg>
        </section>

        <!-- The bottom: the golden doors of Akshardham. -->
        <section class="sagar-doors" :style="{ top: `${worldY(BOTTOM_M) - 96}px` }">
          <div class="sagar-rays" />
          <svg viewBox="0 0 360 380" class="sagar-art">
            <defs>
              <linearGradient id="sagar-gold" x1="0" x2="1"><stop offset="0" stop-color="#b87a08" /><stop offset="0.35" stop-color="#ffe28a" /><stop offset="0.7" stop-color="#f0ac17" /><stop offset="1" stop-color="#a66a06" /></linearGradient>
              <radialGradient id="sagar-light"><stop offset="0" stop-color="#fffbe0" /><stop offset="0.5" stop-color="#ffd860" /><stop offset="1" stop-color="#ffb52e" stop-opacity="0" /></radialGradient>
              <radialGradient id="sagar-lamp"><stop offset="0" stop-color="#ffd45c" stop-opacity="0.75" /><stop offset="1" stop-color="#ff9d1e" stop-opacity="0" /></radialGradient>
            </defs>
            <circle class="sagar-glow" cx="180" cy="210" r="178" fill="url(#sagar-light)" opacity="0.75" />
            <path d="M66 366V150Q66 44 180 14Q294 44 294 150V366h-24V156Q270 70 180 42Q90 70 90 156V366z" fill="url(#sagar-gold)" />
            <path d="M180 0l9 14h-18z" fill="#ffe28a" /><path d="M76 176h208" stroke="#fff3c4" stroke-width="2" opacity="0.6" />
            <path d="M90 366V156Q90 70 180 42Q270 70 270 156V366z" fill="#fff1b8" />
            <path d="M90 366V156Q90 88 148 56V356z" fill="#c98a12" /><path d="M270 366V156Q270 88 212 56V356z" fill="#b97c0c" />
            <g fill="none" stroke="#ffe59a" stroke-width="2.5"><path d="M98 176l42 -8v62l-42 2zM98 246l42 -2v62l-42 6zM262 176l-42 -8v62l42 2zM262 246l-42 -2v62l42 6z" /></g>
            <g fill="#ffe59a"><circle cx="119" cy="202" r="8" /><circle cx="119" cy="277" r="8" /><circle cx="241" cy="202" r="8" /><circle cx="241" cy="277" r="8" /></g>
            <path d="M72 150Q108 186 144 158Q180 192 216 158Q252 186 288 150" fill="none" stroke="#ff8d1f" stroke-width="9" stroke-dasharray="0.1 9.5" stroke-linecap="round" />
            <path d="M48 366h264v12H48z" fill="url(#sagar-gold)" />
          </svg>
        </section>
      </div>

      <!-- Lotus stems close to the camera, so they slide past faster. -->
      <div ref="near" class="sagar-near"><i /><i /></div>

      <div ref="lineLayer" class="sagar-world">
        <!-- Where each loka begins, dripping nectar into the one below. A name that would answer the open prompt is left off. -->
        <div v-for="(loka, i) in SAGAR_LOKAS.slice(0, -1)" :key="loka.name" class="sagar-loka" :style="{ top: `${worldY(loka.from)}px` }">
          <div class="sagar-honey" :style="{ backgroundPositionX: `${-honeyShift(i)}px` }" />
          <span v-if="!secret?.includes(loka.name)">{{ loka.name }}</span>
        </div>

        <!-- Where each kind of answer would take you from here. -->
        <div v-if="base != null" :key="base" class="sagar-reaches" :class="{ 'sagar-reaches-settled': landed }">
          <div
            v-for="(tier, i) in SAGAR_TIERS"
            :key="tier.id"
            class="sagar-reach"
            :class="{ 'sagar-reach-lit': i < passed, 'sagar-reach-hit': tier.id === landed }"
            :style="{ top: `${worldY(base + tier.points * SAGAR_METRES_PER_POINT)}px`, '--tone': tier.color }"
          >
            <span><template v-if="named">{{ tier.name }}</template> +{{ tier.points }}</span>
          </div>
        </div>

        <div class="sagar-ruler" :class="{ 'sagar-ruler-dim': landed }" :style="{ top: `${worldY(0)}px`, height: `${BOTTOM_M * PX_PER_M}px` }">
          <span v-for="m in RULER" :key="m" :style="{ top: `${m * PX_PER_M}px` }">{{ m.toLocaleString('en-GB') }}</span>
        </div>
      </div>

      <canvas ref="canvas" class="sagar-canvas" />
      <div ref="you" class="sagar-you" />
    </div>

    <div ref="diver" class="sagar-diver">
      <div ref="body" class="sagar-diver-body"><slot /></div>
      <slot name="word" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { SAGAR_MAX_SCORE, SAGAR_TIERS, type SagarTierId } from '~/utils/bhaktiSagar'
import { SAGAR_LOKAS, SAGAR_METRES_PER_POINT } from '~/utils/bhaktiSagarDepth'
import { createSagarParticles } from '~/utils/sagarParticles'

/**
 * The sagar and the diver in it: the mandir on the water at dusk, the fourteen
 * lokas under it, and the doors of Akshardham at the bottom. The page says how
 * deep to go. One loop here moves the layers, the diver and the particles by
 * hand, so sinking does not re-render anything.
 */
const props = defineProps<{
  /** Depth in metres the open prompt started from, or null when no points should show. */
  base: number | null
  /** The tier just reached, to light its line up. */
  landed?: SagarTierId | null
  /** Whether the lines are named by rarity as well as points. */
  named?: boolean
  /** Lokas whose names must stay hidden, because the open prompt would accept them. */
  secret?: string[]
  /** Where on screen the diver rests, in pixels from the top of the scene. */
  diverY: number
}>()
const emit = defineEmits<{
  /** The depth on screen, as it changes. */
  depth: [metres: number]
  /** A tier line passed on the way down, counting from 0. */
  cross: [line: number]
}>()

const BOTTOM_M = SAGAR_MAX_SCORE * SAGAR_METRES_PER_POINT
const PX_PER_M = 1.2
/** Water above the start of the dive, so question one is properly under. */
const START_PX = 620
const worldY = (metres: number) => START_PX + metres * PX_PER_M
/** Before a dive the waterline sits this far down the scene. */
const HORIZON = 0.6

const WAVE = `M0 13${Array.from({ length: 12 }, () => 'q25 -13 50 0t50 0').join('')}V26H0z`
const LAMPS = [7, 20, 80, 92]
const BEAMS = [{ left: 8, width: 90 }, { left: 30, width: 60 }, { left: 52, width: 130 }, { left: 78, width: 80 }]
const RULER = Array.from({ length: BOTTOM_M / 100 + 1 }, (_, i) => i * 100)
/** Things to see on the way down. The stone gets darker with the water. */
const LANDMARKS = [
  { m: 640, id: 'lotus', stone: '#3f58b8', edge: '#6f86dc' },
  { m: 1660, id: 'deepmala', stone: '#33459f', edge: '#5b6cc6' },
  { m: 2660, id: 'mandap', stone: '#2f3790', edge: '#5558b8' },
  { m: 3670, id: 'ghant', stone: '#35307f', edge: '#5a4fae' },
  { m: 4650, id: 'lotus', stone: '#382a78', edge: '#6350ac' },
  { m: 5650, id: 'deepmala', stone: '#34226a', edge: '#5e459c' }
]
type Fish = { m: number; seconds: number; start: number; size?: number; back?: boolean; kind?: 'turtle' | 'school' }
const FISH: Fish[] = [
  { m: -230, seconds: 34, start: 0.35, size: 58 },
  { m: 230, seconds: 40, start: 0.62, back: true, kind: 'school' },
  { m: 420, seconds: 28, start: 0.2, size: 44 },
  { m: 1130, seconds: 46, start: 0.5, kind: 'turtle' },
  { m: 1400, seconds: 26, start: 0.75, size: 50, back: true },
  { m: 2130, seconds: 38, start: 0.45, kind: 'school' },
  { m: 2420, seconds: 30, start: 0.3, size: 60, back: true },
  { m: 3180, seconds: 44, start: 0.55, back: true, kind: 'school' },
  { m: 3420, seconds: 33, start: 0.15, size: 46 },
  { m: 4180, seconds: 50, start: 0.4, back: true, kind: 'turtle' },
  { m: 4920, seconds: 31, start: 0.7, size: 54 },
  { m: 5250, seconds: 42, start: 0.25, kind: 'school' },
  { m: 6180, seconds: 36, start: 0.6, size: 50, back: true }
]
const SCHOOL = [[4, 34], [32, 14], [40, 48], [70, 28], [98, 8], [104, 54], [134, 32], [160, 16]] as const
/** Lamps on chains, kept clear of the loka names on the left and the points on the right. */
const HANGING = Array.from({ length: 13 }, (_, i) => ({
  m: 285 + i * 500 + (i * 37) % 40,
  at: ['6%', 'min(15%, 260px)', 'calc(100% - max(13%, 300px))'][i % 3]!
}))
/** The drip tips in one tile of the honey edge: how far along, and how far down. */
const HONEY_TILE = 135
const HONEY_TIPS = [[19, 22], [61, 15], [99, 29]] as const
const honeyShift = (loka: number) => (loka * 53) % HONEY_TILE
const lampX = (row: number, lamp: number) => 180 - 22 - row * 11 + ((lamp - 0.5) * (44 + row * 22)) / (row + 2)

const root = ref<HTMLElement | null>(null)
const sky = ref<HTMLElement | null>(null)
const surfaceLayer = ref<HTMLElement | null>(null)
const waterLayer = ref<HTMLElement | null>(null)
const far = ref<HTMLElement | null>(null)
const artLayer = ref<HTMLElement | null>(null)
const near = ref<HTMLElement | null>(null)
const lineLayer = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const you = ref<HTMLElement | null>(null)
const diver = ref<HTMLElement | null>(null)
const body = ref<HTMLElement | null>(null)
/** Tier lines passed in the dive on screen. */
const passed = ref(0)

let width = 0
let height = 0
/** How tall one tile of lotus stems is. They shrink with the screen. */
let stemTile = 900
/** Metres down. At the surface, with the mandir in view, `surface` is 1 and this means nothing yet. */
let depth = 0
let surface = 1
/** Where the waterline and the diver are on screen now. They ease to where they should be. */
let horizon = 0
let anchor = 0
/** Where the top of the world was drawn last. */
let drawnAt = 0
let bob = 0
let bobSpeed = 0
let still = false
let handle = 0
let last = 0
let particles: ReturnType<typeof createSagarParticles> | undefined
let sizes: ResizeObserver | undefined
let views: IntersectionObserver | undefined
let dive: { from: number; to: number; fromSurface: boolean; points: number; length: number; began: number; resolve: () => void } | null = null

const mix = (a: number, b: number, share: number) => a + (b - a) * share
const between = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const worldTop = () => mix(anchor - worldY(depth), horizon, surface)

/** Draws the layers and the diver where they are now. `lead` is how far a sinking diver runs ahead of the camera. */
function place(lead = 0, pace = 0, now = 0) {
  const top = worldTop()
  const move = `translate3d(0, ${top}px, 0)`
  for (const layer of [surfaceLayer, waterLayer, artLayer, lineLayer]) if (layer.value) layer.value.style.transform = move
  if (sky.value) sky.value.style.transform = `translate3d(0, ${(top - horizon) * 0.4}px, 0)`
  // Each tile repeats, so these only ever move by one tile. They fade in under water and out by the doors.
  const under = between(-top / 500, 0, 1) * between((worldY(BOTTOM_M) - 420 + top) / 700, 0, 1)
  if (far.value) {
    far.value.style.transform = `translate3d(0, ${((top * 0.42) % 640) - 640}px, 0)`
    far.value.style.opacity = String(under)
  }
  if (near.value) {
    near.value.style.transform = `translate3d(0, ${((top * 1.35) % stemTile) - stemTile}px, 0)`
    near.value.style.opacity = String(under)
  }
  const y = anchor + bob + lead
  if (you.value) {
    you.value.style.transform = `translate3d(0, ${anchor}px, 0)`
    you.value.style.opacity = String(1 - surface)
  }
  if (diver.value) diver.value.style.transform = `translate3d(0, ${y + (still ? 0 : Math.sin(now / 850) * 5)}px, 0)`
  if (body.value) {
    const size = between(height / 560, 0.6, 1)
    const lean = still ? 0 : Math.sin(now / 1300) * 4 * (1 - pace)
    body.value.style.transform = `translate(-50%, -50%) rotate(${lean}deg) scale(${size * (1 - pace * 0.1)}, ${size * (1 + pace * 0.16)})`
  }
  return y
}

/** Slow off the mark, fastest a third of the way, then a long glide that leaves the last line in doubt. */
const fallen = (t: number) => t * t * (6 - 8 * t + 3 * t * t)
/** How fast that is, from 0 to 1. */
const fallPace = (t: number) => (12 * t * (1 - t) ** 2) / 1.78

function frame(now: number) {
  handle = requestAnimationFrame(frame)
  const dt = last ? Math.min(50, now - last) : 16
  last = now
  const settle = 1 - Math.exp(-dt / 160)
  horizon = mix(horizon, height * HORIZON, settle)
  anchor = mix(anchor, props.diverY, settle)
  bobSpeed += (-bob * 0.00011 - bobSpeed * 0.0065) * dt
  bob += bobSpeed * dt

  let lead = 0
  let pace = 0
  let landed = false
  if (dive) {
    dive.began ||= now
    const t = Math.min(1, (now - dive.began) / dive.length)
    const share = fallen(t)
    pace = fallPace(t) * Math.min(1, 0.45 + dive.points / 70)
    lead = pace * Math.min(84, height * 0.1)
    // A small lift first, like a breath before the plunge.
    if (t < 0.12) lead -= Math.sin((Math.PI * t) / 0.12) * 12
    depth = mix(dive.from, dive.to, share)
    if (dive.fromSurface) surface = 1 - share
    emit('depth', depth)
    landed = t === 1
  }

  const y = place(lead, pace, now)
  const top = worldTop()
  const moved = top - drawnAt
  drawnAt = top
  if (dive && !dive.fromSurface) {
    while (passed.value < SAGAR_TIERS.length) {
      const tier = SAGAR_TIERS[passed.value]!
      const line = dive.from + tier.points * SAGAR_METRES_PER_POINT
      if (depth < line - 0.5) break
      particles?.sparks(top + worldY(line), tier.color)
      emit('cross', passed.value++)
    }
  }
  if (particles) {
    if (pace > 0.1 && moved < 0) particles.trail(width / 2, y - 30, -moved)
    dripFrom(top, dt)
    if (landed && dive?.points) particles.splash(width / 2, y, dive.points)
    particles.frame({ now, dt, moved: Math.abs(moved) > height ? 0 : moved, waterline: top, deep: depth / BOTTOM_M })
  }
  if (landed) {
    bobSpeed = 0.16
    finish()
  }
}

/** Lets drops fall from the honey lines on screen. The nectar thickens on the way to Akshardham. */
function dripFrom(top: number, dt: number) {
  for (let i = 0; i < SAGAR_LOKAS.length - 1; i++) {
    const y = top + worldY(SAGAR_LOKAS[i]!.from)
    if (y < -40 || y > height || Math.random() > dt * (0.0007 + i * 0.00016)) continue
    const [along, down] = HONEY_TIPS[Math.floor(Math.random() * 3)]!
    particles?.drip(along + HONEY_TILE * Math.floor(Math.random() * Math.ceil((width * 0.5) / HONEY_TILE)) - honeyShift(i), y + down)
  }
}

function finish() {
  const done = dive
  dive = null
  done?.resolve()
}

/** Goes straight to a depth, or to the surface with null. */
function jump(metres: number | null) {
  surface = metres == null ? 1 : 0
  depth = metres ?? 0
  finish()
  if (still || !handle) {
    horizon = height * HORIZON
    anchor = props.diverY
  }
  place(0, 0, last)
  drawnAt = worldTop()
  emit('depth', depth)
}

/** Sinks to a depth, ringing out each tier line as it goes by. */
function sink(metres: number): Promise<void> {
  const fromSurface = surface === 1
  const from = fromSurface ? 0 : depth
  const points = (metres - from) / SAGAR_METRES_PER_POINT
  passed.value = 0
  if (still || document.visibilityState === 'hidden' || (!fromSurface && points <= 0)) {
    jump(metres)
    if (!fromSurface) passed.value = SAGAR_TIERS.filter(tier => tier.points <= points).length
    if (!still) bobSpeed = 0.2
    return Promise.resolve()
  }
  finish()
  return new Promise((resolve) => {
    dive = { from, to: metres, fromSurface, points, length: fromSurface ? 2600 : 1400 + points * 23, began: 0, resolve }
  })
}

/** Keeps the picture still when the scene itself moves on the page, then eases it to its new place. */
function nudge(pixels: number) {
  if (still) return
  horizon += pixels
  anchor += pixels
}

function start() {
  if (handle || still) return
  last = 0
  handle = requestAnimationFrame(frame)
}

function stop() {
  cancelAnimationFrame(handle)
  handle = 0
}

function measure() {
  const first = !height
  width = root.value?.clientWidth || 0
  height = root.value?.clientHeight || 0
  stemTile = (Math.min(width * 0.34, 190) / 190) * 900
  particles?.resize(width, height)
  if (!first && !still) return
  horizon = height * HORIZON
  anchor = props.diverY
  place()
  drawnAt = worldTop()
}

onMounted(() => {
  still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!still && canvas.value) particles = createSagarParticles(canvas.value)
  measure()
  sizes = new ResizeObserver(measure)
  sizes.observe(root.value!)
  // Off screen there is nothing to move.
  views = new IntersectionObserver(([entry]) => entry?.isIntersecting || dive ? start() : stop())
  views.observe(root.value!)
  start()
})
watch(() => props.diverY, () => {
  if (!still) return
  anchor = props.diverY
  place()
})
onUnmounted(() => {
  stop()
  finish()
  sizes?.disconnect()
  views?.disconnect()
})

defineExpose({ jump, sink, nudge })
</script>

<style scoped>
.sagar-scene {
  position: absolute;
  inset: 0;
  container-type: size;
}
.sagar-layers {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #2a47a0;
}
/* Darkens the edges, so the eye stays on the diver. */
.sagar-layers::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 75% 70% at 50% 52%, transparent 55%, rgba(9, 4, 38, 0.5));
}
.sagar-sky {
  position: absolute;
  inset: 0;
  background: linear-gradient(#1d1150, #46206f 20%, #94386f 38%, #e87a55 51%, #ffc878 60%);
  will-change: transform;
}
.sagar-stars {
  position: absolute;
  inset: 0 0 62%;
  opacity: 0.8;
  background:
    radial-gradient(circle at 24px 38px, #fff 0 1px, transparent 1.6px),
    radial-gradient(circle at 108px 92px, #ffe9c4 0 1.2px, transparent 1.8px),
    radial-gradient(circle at 170px 22px, #fff 0 0.8px, transparent 1.4px),
    radial-gradient(circle at 66px 142px, #fff 0 0.7px, transparent 1.3px);
  background-size: 210px 170px;
  mask-image: linear-gradient(#000, transparent);
}
.sagar-sun {
  position: absolute;
  top: 56%;
  left: 50%;
  width: 760px;
  height: 760px;
  border-radius: 9999px;
  background: radial-gradient(circle, #fff6d6 0 11%, rgba(255, 214, 130, 0.75) 14%, rgba(255, 170, 90, 0.35) 32%, transparent 66%);
  transform: translate(-50%, -58%);
}
/* Bands of evening cloud. */
.sagar-haze {
  position: absolute;
  inset: 22% -10% 38%;
  background:
    radial-gradient(ellipse 34% 5% at 18% 30%, rgba(255, 196, 170, 0.5), transparent),
    radial-gradient(ellipse 28% 4% at 80% 18%, rgba(255, 186, 176, 0.42), transparent),
    radial-gradient(ellipse 40% 5% at 74% 62%, rgba(255, 222, 170, 0.55), transparent),
    radial-gradient(ellipse 26% 4% at 30% 74%, rgba(255, 226, 180, 0.5), transparent);
  animation: sagar-drift 26s ease-in-out infinite alternate;
}
.sagar-world {
  position: absolute;
  inset: 0 0 auto;
  height: 0;
  will-change: transform;
}
.sagar-world > * {
  position: absolute;
}
.sagar-skyline {
  inset: -58px 0 auto;
  height: 60px;
  opacity: 0.55;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='60'%3E%3Cg fill='%236b2a5e'%3E%3Cpath d='M0 60V48Q60 38 130 46T260 44T390 46T520 48V60z'/%3E%3Cpath d='M48 48V34q0-16 9-24q9 8 9 24v14zM56 10V3h2v7zM30 48V40q0-9 6-14q6 5 6 14v8zM72 48V40q0-9 6-14q6 5 6 14v8z'/%3E%3Cpath d='M322 48V36q0-12 8-19q8 7 8 19v12zM329 17v-6h2v6zM340 48v-6q0-8 5-12q5 4 5 12v6z'/%3E%3Cpath d='M180 46q-2-14 2-26q-10-1-14 5q3-10 14-9q-4-7-12-6q10-6 15 4q4-9 14-5q-8 0-11 7q10-1 13 8q-5-6-14-4q-3 12-2 26zM448 47q-2-10 1-20q-8 0-11 4q3-8 11-7q-3-5-9-5q8-4 12 3q3-7 11-4q-6 1-9 6q8-1 11 6q-5-4-12-3q-2 10-1 20z'/%3E%3C/g%3E%3C/svg%3E") 50% 100% repeat-x;
}
.sagar-temple {
  /* The drawing's waterline is 292 of its 372 units down. */
  left: 50%;
  width: min(92%, 460px, 50cqh);
  transform: translate(-50%, -78.5%);
}
.sagar-bob {
  animation: sagar-bob 5s ease-in-out infinite alternate;
}
.sagar-water {
  inset-inline: 0;
  top: 0;
  background: linear-gradient(
    rgba(255, 170, 110, 0.4) 0,
    rgba(140, 78, 150, 0.78) 46px,
    #4d479f 150px,
    #2c4aa4 620px,
    #233c93 1500px,
    #202e7f 2900px,
    #22226c 4300px,
    #1f1757 5800px,
    #180d41 7300px,
    #2b103f 8300px,
    #57203a 8800px,
    #6b2c2f 9100px,
    #2c0c1e 9700px
  );
}
/* The setting sun on the water. */
.sagar-glint {
  inset: 0 0 auto;
  height: 210px;
  background: radial-gradient(ellipse min(46%, 330px) 100% at 50% 0, rgba(255, 220, 150, 0.6), transparent);
}
.sagar-beam {
  top: 40px;
  height: 1700px;
  opacity: 0.5;
  background: linear-gradient(rgba(255, 214, 160, 0.34), rgba(150, 190, 255, 0.16) 40%, transparent);
  filter: blur(16px);
  transform: skewX(-13deg);
  transform-origin: 50% 0;
  animation: sagar-beam 7s ease-in-out infinite alternate;
}
.sagar-wave {
  top: -11px;
  left: -100px;
  width: calc(100% + 200px);
  min-width: 1200px;
  height: 20px;
  animation: sagar-wave 8s linear infinite;
}
.sagar-wave-b {
  top: -4px;
  animation-duration: 12s;
  animation-direction: reverse;
}
.sagar-diya {
  top: -20px;
  width: 30px;
  animation: sagar-bob 3.5s ease-in-out infinite alternate;
}
.sagar-far,
.sagar-near {
  position: absolute;
  inset: 0;
  opacity: 0;
  will-change: transform;
}
.sagar-far {
  height: calc(100% + 1280px);
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='640'%3E%3Cg fill='%2393a4ff' fill-opacity='.19'%3E%3Cpath d='M0 96H42Q30 104 26 122Q18 130 18 150V540Q18 566 34 604H0zM360 96H318Q330 104 334 122Q342 130 342 150V540Q342 566 326 604H360z'/%3E%3Cpath d='M0 604H360V609H0z'/%3E%3Cpath d='M44 96C62 44 96 60 118 32C138 42 160 20 180 4C200 20 222 42 242 32C264 60 298 44 316 96C296 66 262 78 240 52C220 60 200 42 180 26C160 42 140 60 120 52C98 78 64 66 44 96z'/%3E%3Cpath d='M179 26h2V56h-2zM168 82Q170 60 180 57Q190 60 192 82L197 90H163z'/%3E%3C/g%3E%3Cg fill='%23b9c4ff' fill-opacity='.18'%3E%3Cpath d='M0 236H24V246H0zM0 390H24V400H0zM360 236H336V246H360zM360 390H336V400H360z'/%3E%3C/g%3E%3C/svg%3E") 50% 0;
  mask-image: linear-gradient(90deg, #000 12%, rgba(0, 0, 0, 0.12) 40% 60%, #000 88%);
}
.sagar-near {
  height: calc(100% + 1800px);
}
.sagar-near i {
  position: absolute;
  inset-block: 0;
  left: 0;
  width: min(34%, 190px);
  opacity: 0.5;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='190' height='900' viewBox='0 0 190 900'%3E%3Cg fill='none' stroke='%230b0733' stroke-linecap='round'%3E%3Cpath d='M22 900C66 740-14 590 34 420C52 340 40 270 64 196' stroke-width='7'/%3E%3Cpath d='M-12 900C14 800 78 770 70 660C64 612 92 588 108 548' stroke-width='5'/%3E%3Cpath d='M-6 420C30 380 8 300 14 240C18 190-4 150-10 110' stroke-width='6'/%3E%3C/g%3E%3Cg fill='%230b0733'%3E%3Cpath d='M64 200Q36 184 42 146Q56 154 60 168Q60 140 66 124Q74 140 74 168Q80 154 94 146Q98 184 64 200z'/%3E%3Cpath d='M108 552Q88 540 92 512Q102 518 105 528Q105 508 110 496Q116 508 116 528Q121 518 131 512Q134 540 108 552z'/%3E%3Cpath d='M18 512Q74 468 128 508Q80 552 18 512zM-30 330Q24 292 66 330Q22 366-30 330zM48 742Q98 706 146 742Q102 778 48 742zM-40 836Q14 802 58 838Q14 872-40 836z'/%3E%3C/g%3E%3C/svg%3E") 0 0 / 100% auto;
}
.sagar-near i + i {
  right: 0;
  left: auto;
  background-position-y: 430px;
  transform: scaleX(-1);
}
.sagar-ghat {
  top: 46px;
  width: min(19%, 190px);
  height: 560px;
  opacity: 0.55;
  mask-image: linear-gradient(#000 55%, transparent);
}
.sagar-ghat-left { left: 0; }
.sagar-ghat-right {
  right: 0;
  transform: scaleX(-1);
}
.sagar-swim {
  left: 0;
  width: 100%;
  color: rgba(13, 15, 74, 0.55);
  animation: sagar-swim linear infinite;
}
.sagar-swim-deep {
  color: rgba(150, 140, 255, 0.2);
}
.sagar-swim-back {
  animation-name: sagar-swim-back;
}
.sagar-swim-back svg {
  transform: scaleX(-1);
}
.sagar-hanging {
  transform-origin: 50% 0;
  animation: sagar-swing 4.2s ease-in-out infinite alternate;
}
.sagar-hanging::before {
  content: '';
  position: absolute;
  top: 140px;
  left: 50%;
  width: 150px;
  height: 150px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(255, 196, 80, 0.42), transparent 66%);
  transform: translate(-50%, -50%);
}
.sagar-hanging svg {
  position: relative;
}
.sagar-mark,
.sagar-doors {
  left: 50%;
  width: min(84%, 380px);
  transform: translateX(-50%);
}
.sagar-mark {
  opacity: 0.85;
}
.sagar-art {
  position: relative;
  display: block;
  width: 100%;
  overflow: visible;
}
.sagar-stone {
  fill: var(--stone);
}
.sagar-edge {
  fill: none;
  stroke: var(--edge);
}
.sagar-line-art {
  stroke: var(--edge);
  stroke-width: 1.5;
}
.sagar-flame {
  animation: sagar-flicker 1.4s ease-in-out infinite alternate;
}
.sagar-ghant {
  animation: sagar-swing 3s ease-in-out infinite alternate;
}
.sagar-glow {
  transform-origin: 180px 210px;
  animation: sagar-glow 3.4s ease-in-out infinite alternate;
}
.sagar-rays {
  position: absolute;
  top: 170px;
  left: 50%;
  width: 1100px;
  height: 1100px;
  margin: -550px 0 0 -550px;
  background: repeating-conic-gradient(rgba(255, 214, 120, 0.26) 0 5deg, transparent 5deg 15deg);
  mask-image: radial-gradient(circle, #000 12%, transparent 66%);
  animation: sagar-turn 120s linear infinite;
}
.sagar-loka {
  inset-inline: 0;
}
/* One tile of honey: a band along the line with three drips of different lengths. */
.sagar-honey {
  position: absolute;
  inset: -2px 0 auto;
  height: 36px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='48'%3E%3Cdefs%3E%3ClinearGradient id='h' x2='0' y2='1'%3E%3Cstop stop-color='%23ffe27a'/%3E%3Cstop offset='.35' stop-color='%23fdc500'/%3E%3Cstop offset='1' stop-color='%23e08a00'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M0 0H180V4C160 4 146 5 141 11C138 16 140 32 137 38Q132 46 127 38C124 32 126 16 123 11C117 4 98 4 91 8C87 11 89 17 86 21Q82 26 78 21C75 17 77 11 73 8C62 4 42 4 35 9C31 14 34 24 31 29Q26 36 21 29C18 24 21 14 17 9C13 5 8 4 0 4Z' fill='url(%23h)'/%3E%3Cpath d='M129 17v16M23 15v10M82 12v5' stroke='%23fff6cf' stroke-width='2' stroke-linecap='round' opacity='.75'/%3E%3C/svg%3E") 0 0 / 135px 36px repeat-x;
  mask-image: linear-gradient(90deg, #000 26%, transparent 60%);
}
.sagar-loka span {
  position: absolute;
  top: 42px;
  left: max(16px, 50% - 540px);
  color: #ffe6a3;
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  text-shadow: 0 1px 10px rgba(9, 4, 38, 0.8);
}
.sagar-reaches {
  inset-inline: 0;
  animation: sagar-appear 0.7s ease-out;
}
.sagar-reach {
  position: absolute;
  inset-inline: 0;
  height: 1px;
  color: var(--tone);
  opacity: 0.9;
  transition: opacity 0.4s ease;
}
.sagar-reach::before {
  content: '';
  position: absolute;
  inset: 0 62px 0 0;
  opacity: 0.6;
  transition: opacity 0.25s ease;
  background: repeating-linear-gradient(90deg, currentColor 0 5px, transparent 5px 11px);
  mask-image: linear-gradient(90deg, transparent 20%, #000 75%);
}
/* A bar of light that flashes across as the diver goes through. */
.sagar-reach::after {
  content: '';
  position: absolute;
  inset: -1px 0;
  background: linear-gradient(90deg, transparent, currentColor 30% 70%, transparent);
  box-shadow: 0 0 22px 2px currentColor;
  opacity: 0;
}
.sagar-reach span {
  position: absolute;
  right: 66px;
  bottom: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  white-space: nowrap;
  text-shadow: 0 1px 8px rgba(9, 4, 38, 0.9);
}
.sagar-reach-lit {
  opacity: 1;
}
.sagar-reach-lit::before {
  opacity: 1;
}
.sagar-reach-lit::after {
  animation: sagar-flash 0.9s ease-out;
}
/* Once the answer has landed, its result is read over the lines above it. */
.sagar-reaches-settled .sagar-reach {
  opacity: 0.12;
}
.sagar-reaches-settled .sagar-reach-hit {
  opacity: 1;
  filter: drop-shadow(0 0 7px currentColor);
}
.sagar-ruler {
  right: 0;
  width: 60px;
  background: repeating-linear-gradient(rgba(255, 255, 255, 0.34) 0 1px, transparent 1px 24px) right / 8px 100% no-repeat;
}
.sagar-ruler span {
  position: absolute;
  right: 0;
  padding-right: 22px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  transform: translateY(-50%);
  transition: opacity 0.4s ease;
}
/* Out of the way of the result on a narrow phone. */
.sagar-ruler-dim span {
  opacity: 0.3;
}
.sagar-ruler span::after {
  content: '';
  position: absolute;
  top: 50%;
  right: 0;
  width: 16px;
  border-top: 1.5px solid rgba(255, 255, 255, 0.75);
}
.sagar-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.sagar-you {
  position: absolute;
  top: -6px;
  right: 0;
  border: 6px solid transparent;
  border-right: 11px solid #fdc500;
  filter: drop-shadow(0 0 6px #fdc500);
}
.sagar-diver {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 1;
  width: 0;
  height: 0;
  will-change: transform;
}
.sagar-diver-body {
  position: absolute;
  transform: translate(-50%, -50%);
}
@keyframes sagar-appear {
  from { opacity: 0; }
}
@keyframes sagar-flash {
  from { opacity: 1; }
}
@keyframes sagar-bob {
  from { transform: translateY(-4px) rotate(-0.7deg); }
  to { transform: translateY(5px) rotate(0.7deg); }
}
@keyframes sagar-drift {
  to { transform: translateX(5%); }
}
@keyframes sagar-beam {
  from { opacity: 0.25; }
  to { opacity: 0.7; }
}
@keyframes sagar-wave {
  to { transform: translateX(100px); }
}
@keyframes sagar-swim {
  from { transform: translateX(-200px); }
  to { transform: translateX(calc(100% + 100px)); }
}
@keyframes sagar-swim-back {
  from { transform: translateX(calc(100% + 100px)); }
  to { transform: translateX(-200px); }
}
@keyframes sagar-flicker {
  from { opacity: 0.6; }
}
@keyframes sagar-swing {
  from { transform: rotate(-4deg); }
  to { transform: rotate(4deg); }
}
@keyframes sagar-glow {
  from { transform: scale(0.94); }
  to { transform: scale(1.06); }
}
@keyframes sagar-turn {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .sagar-layers * {
    animation: none !important;
  }
}
</style>
