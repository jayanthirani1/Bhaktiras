<template>
  <div ref="root" class="sagar-sky" aria-hidden="true">
    <div class="sagar-sun" />
    <div ref="world" class="sagar-world">
      <svg class="sagar-cloud" style="left: -9%; top: -190px; width: 130px" viewBox="0 0 130 44"><path d="M20 40a16 16 0 0 1 3-31 26 26 0 0 1 47-3 20 20 0 0 1 33 12 13 13 0 0 1 6 22z" fill="#fff" /></svg>
      <svg class="sagar-cloud sagar-cloud-b" style="right: -14%; top: -150px; width: 170px" viewBox="0 0 130 44"><path d="M20 40a16 16 0 0 1 3-31 26 26 0 0 1 47-3 20 20 0 0 1 33 12 13 13 0 0 1 6 22z" fill="#fff" /></svg>
      <svg class="sagar-cloud" style="left: 5%; top: -95px; width: 74px" viewBox="0 0 130 44"><path d="M20 40a16 16 0 0 1 3-31 26 26 0 0 1 47-3 20 20 0 0 1 33 12 13 13 0 0 1 6 22z" fill="#fff" /></svg>

      <div class="sagar-temple"><div class="sagar-bob"><SagarTemple /></div></div>

      <!-- The water starts see-through, so the bottom of the temple shows below the line. -->
      <div class="sagar-water" :style="{ height: `${worldY(BOTTOM_M) + 900}px` }" />
      <svg class="sagar-wave" viewBox="0 0 1200 26" preserveAspectRatio="none"><path :d="WAVE" fill="#eafcff" opacity="0.55" /></svg>
      <svg class="sagar-wave sagar-wave-b" viewBox="0 0 1200 26" preserveAspectRatio="none"><path :d="WAVE" fill="#5fd0dc" opacity="0.6" /></svg>
      <div v-for="lamp in LAMPS" :key="lamp" class="sagar-lamp" :style="{ left: `${lamp}%`, animationDelay: `-${lamp / 20}s` }">
        <svg viewBox="0 0 34 34"><circle cx="17" cy="11" r="11" fill="#ffd76a" opacity="0.4" /><path d="M17 2q6 8 0 14q-6 -6 0 -14z" fill="#ff9d1e" /><path d="M4 17h26q-3 11 -13 11T4 17z" fill="#a8482a" /><path d="M4 17h26l-1 4H5z" fill="#d8733f" /></svg>
      </div>

      <!-- Carved pillars down both sides, all the way to the golden doors. -->
      <div v-for="side in ['left', 'right']" :key="side" class="sagar-pillar" :class="`sagar-pillar-${side}`" :style="{ height: `${worldY(BOTTOM_M) - 60}px` }" />

      <!-- The ghat: steps from the water's edge down to where the dive begins. -->
      <svg v-for="side in ['left', 'right']" :key="`ghat-${side}`" class="sagar-ghat" :class="`sagar-ghat-${side}`" viewBox="0 0 120 440" preserveAspectRatio="none">
        <g v-for="i in 8" :key="i">
          <rect x="0" :y="(i - 1) * 55" :width="126 - i * 14" height="55" :fill="i % 2 ? '#1c7f93' : '#176f86'" />
          <rect x="0" :y="(i - 1) * 55" :width="126 - i * 14" height="5" fill="#f0c768" opacity="0.55" />
        </g>
      </svg>

      <div v-for="fish in FISH" :key="fish.m" class="sagar-swim" :class="{ 'sagar-swim-back': fish.back }" :style="{ top: `${worldY(fish.m)}px`, animationDuration: `${fish.seconds}s`, animationDelay: `-${fish.seconds * fish.start}s` }">
        <svg v-if="fish.turtle" viewBox="0 0 90 50" width="84">
          <path d="M22 34q-12 2 -16 12q12 2 22 -6zM60 36q4 10 14 12q2 -10 -6 -16z" fill="#7fb069" />
          <path d="M68 20q8 -12 18 -6q6 8 -4 13q-8 3 -14 1z" fill="#94c47d" /><circle cx="80" cy="18" r="1.6" fill="#1d2b1a" />
          <path d="M10 32Q18 6 42 6T72 30Q42 42 10 32z" fill="#4f7d4a" /><path d="M24 14l10 8 14 -2 10 -9M34 22l-6 13M48 20l8 14" stroke="#86b174" stroke-width="2" fill="none" />
        </svg>
        <svg v-else viewBox="0 0 70 34" :width="fish.size">
          <path d="M16 17Q4 4 1 6Q6 17 1 29Q5 30 16 17z" :fill="fish.fin" />
          <path d="M12 17Q30 0 54 9Q66 14 68 18Q60 28 44 28Q26 29 12 17z" :fill="fish.body" />
          <path d="M26 9Q34 3 42 6Q40 14 32 16Q26 14 26 9zM44 26Q40 20 46 18Q54 18 54 24z" :fill="fish.spot" /><circle cx="60" cy="16" r="1.9" fill="#2b1a1a" />
        </svg>
      </div>

      <span v-for="bubble in BUBBLES" :key="bubble.m" class="sagar-bubbles" :style="{ top: `${worldY(bubble.m)}px`, left: `${bubble.left}%`, width: `${bubble.size}px`, height: `${bubble.size}px`, animationDelay: `-${bubble.m % 7}s` }" />

      <section v-for="mark in LANDMARKS" :key="mark.m" class="sagar-mark" :style="{ top: `${worldY(mark.m)}px` }">
        <svg v-if="mark.id === 'lotus'" viewBox="0 0 360 120" class="sagar-art">
          <g v-for="lotus in [[60, 74, 0.8], [180, 60, 1.25], [304, 78, 0.9]]" :key="lotus[0]" :transform="`translate(${lotus[0]} ${lotus[1]}) scale(${lotus[2]})`">
            <path d="M0 26V60" stroke="#4d9d6d" stroke-width="3" /><ellipse cx="0" cy="26" rx="44" ry="8" fill="#2f8f6b" opacity="0.8" />
            <path d="M0 24Q-46 20 -42 -2Q-20 -4 0 24Q46 20 42 -2Q20 -4 0 24z" fill="#f48fb8" /><path d="M0 24Q-34 6 -24 -18Q-6 -8 0 24Q34 6 24 -18Q6 -8 0 24z" fill="#ffb3d0" /><path d="M0 24Q-15 0 0 -28Q15 0 0 24z" fill="#ffe0ec" />
          </g>
        </svg>
        <svg v-else-if="mark.id === 'deepmala'" viewBox="0 0 360 190" class="sagar-art">
          <path d="M168 186L174 22h12l6 164z" fill="#c59a62" /><path d="M140 186h80l-8 -14h-64z" fill="#a67a45" />
          <g v-for="row in 6" :key="row">
            <path :d="`M${180 - 22 - row * 11} ${20 + row * 24}h${44 + row * 22}`" stroke="#e2b877" stroke-width="4" stroke-linecap="round" />
            <g v-for="lamp in row + 2" :key="lamp" class="sagar-flame" :style="{ animationDelay: `-${(row * lamp) % 5 / 3}s` }">
              <circle :cx="lampX(row, lamp)" :cy="11 + row * 24" r="9" fill="#ffcf5a" opacity="0.35" /><path :d="`M${lampX(row, lamp)} ${3 + row * 24}q5 7 0 13q-5 -6 0 -13z`" fill="#ffb02e" />
            </g>
          </g>
          <circle cx="180" cy="14" r="13" fill="#ffcf5a" opacity="0.4" /><path d="M180 0q7 10 0 20q-7 -10 0 -20z" fill="#ffd65c" />
        </svg>
        <svg v-else-if="mark.id === 'mandap'" viewBox="0 0 360 170" class="sagar-art">
          <path d="M8 18h344l8 -12H0z" fill="#e8b84d" /><path d="M8 18h344v10H8z" fill="#8a1b46" /><path d="M14 23h334" stroke="#ffe3a0" stroke-width="4" stroke-dasharray="0.1 9" stroke-linecap="round" />
          <g v-for="x in [16, 98, 180, 262, 344]" :key="x" fill="#ecd3ac"><path :d="`M${x - 12} 28h24l-5 14h-14zM${x - 6} 42h12v106h-12zM${x - 12} 148h24v14h-24z`" /><path :d="`M${x - 8} 74h16M${x - 8} 110h16`" stroke="#b98d54" stroke-width="3" /></g>
          <g v-for="x in [57, 139, 221, 303]" :key="`arch-${x}`"><path :d="`M${x - 35} 62Q${x - 30} 40 ${x - 12} 40Q${x} 28 ${x + 12} 40Q${x + 30} 40 ${x + 35} 62`" fill="none" stroke="#f3dcb4" stroke-width="5" /><path :d="`M${x} 36v20`" stroke="#e8b84d" stroke-width="2" /><path :d="`M${x - 9} 74q0 -18 9 -18t9 18l3 5h-24z`" fill="#f3b72f" /><circle :cx="x" cy="81" r="3" fill="#c07d12" /></g>
        </svg>
        <svg v-else-if="mark.id === 'ghant'" viewBox="0 0 360 180" class="sagar-art">
          <g class="sagar-ghant"><path d="M180 0v40" stroke="#d9a441" stroke-width="6" stroke-dasharray="8 4" /><path d="M150 122q2 -20 6 -46q6 -36 24 -36t24 36q4 26 6 46l14 18H136z" fill="#e9ab2b" /><path d="M160 116q2 -52 14 -66q-10 28 -6 66z" fill="#ffe08a" /><path d="M146 122h68M151 100h58" stroke="#a96d10" stroke-width="3" /><circle cx="180" cy="149" r="9" fill="#b87414" /></g>
          <g v-for="x in [60, 300]" :key="x" :transform="`translate(${x} 0) scale(0.55)`"><path d="M0 0v40" stroke="#d9a441" stroke-width="7" stroke-dasharray="8 4" /><path d="M-30 122q2 -20 6 -46q6 -36 24 -36t24 36q4 26 6 46l14 18H-44z" fill="#d99a24" /><circle cx="0" cy="149" r="9" fill="#a86a12" /></g>
        </svg>
        <p><strong>{{ mark.m.toLocaleString('en-GB') }} m · {{ mark.name }}</strong>{{ mark.line }}</p>
      </section>

      <!-- The bottom: the golden doors of the garbhagruh. -->
      <section class="sagar-doors" :style="{ top: `${worldY(BOTTOM_M) - 210}px` }">
        <svg viewBox="0 0 360 380" class="sagar-art">
          <defs>
            <linearGradient id="sagar-gold" x1="0" x2="1"><stop offset="0" stop-color="#b87a08" /><stop offset="0.35" stop-color="#ffe28a" /><stop offset="0.7" stop-color="#f0ac17" /><stop offset="1" stop-color="#a66a06" /></linearGradient>
            <radialGradient id="sagar-light"><stop offset="0" stop-color="#fffbe0" /><stop offset="0.5" stop-color="#ffd860" /><stop offset="1" stop-color="#ffb52e" stop-opacity="0" /></radialGradient>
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
          <g v-for="x in [36, 324]" :key="x" :transform="`translate(${x} 330)`"><path d="M-14 34q-12 -24 6 -36h16q18 12 6 36z" fill="url(#sagar-gold)" /><path d="M-10 -4h20l-4 6h-12z" fill="#ffe28a" /><path d="M0 -4q-20 -6 -22 -22q18 2 22 22q4 -20 22 -22q-2 16 -22 22z" fill="#3f9b57" /><circle cx="0" cy="-14" r="9" fill="#a5672f" /></g>
        </svg>
        <p><strong>{{ BOTTOM_M.toLocaleString('en-GB') }} m · The golden doors</strong>Seven perfect answers bring you here.</p>
      </section>

      <!-- Where each kind of answer would take you from here. -->
      <template v-if="base != null">
        <div
          v-for="tier in SAGAR_TIERS"
          :key="tier.id"
          class="sagar-line"
          :class="{ 'sagar-line-hit': tier.id === landed }"
          :style="{ top: `${worldY(base + tier.points * SAGAR_METRES_PER_POINT)}px`, color: tier.color }"
        >
          <span>{{ tier.emoji }} {{ tier.name }}</span>
        </div>
      </template>

      <div class="sagar-ruler" :style="{ top: `${worldY(0)}px`, height: `${worldY(BOTTOM_M) - worldY(0)}px` }">
        <span v-for="m in RULER" :key="m" :style="{ top: `${m * PX_PER_M}px` }">{{ m.toLocaleString('en-GB') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SAGAR_MAX_SCORE, SAGAR_TIERS, type SagarTierId } from '~/utils/bhaktiSagar'
import { SAGAR_METRES_PER_POINT } from '~/utils/bhaktiSagarDepth'

/**
 * Everything behind the question card: the sky, the floating temple, and the
 * seven thousand metres under it. The page tells the camera where to go, and
 * the camera moves by itself so sinking does not re-render anything.
 */
const props = defineProps<{
  /** Depth in metres the open prompt started from, or null when no lines should show. */
  base: number | null
  /** The tier just reached, to light its line up. */
  landed?: SagarTierId | null
  /** Where on screen the diver floats, in pixels from the top of the scene. */
  diverY: number
}>()
const emit = defineEmits<{
  /** The depth on screen, as it changes. */
  depth: [metres: number]
  /** A tier line passed on the way down, counting from 0. */
  cross: [line: number]
}>()

const BOTTOM_M = SAGAR_MAX_SCORE * SAGAR_METRES_PER_POINT
const PX_PER_M = 0.5
/** Water above the start of the dive, so question one is properly under. */
const START_PX = 560
const worldY = (metres: number) => START_PX + metres * PX_PER_M

const WAVE = `M0 13${Array.from({ length: 12 }, () => 'q25 -13 50 0t50 0').join('')}V26H0z`
const LAMPS = [7, 20, 80, 92]
const RULER = Array.from({ length: BOTTOM_M / 500 + 1 }, (_, i) => i * 500)
const LANDMARKS = [
  { m: 1000, id: 'lotus', name: 'Lotus pond', line: 'Kamal grows from the mud and stays clean.' },
  { m: 2100, id: 'deepmala', name: 'Deepmala', line: 'A tower of lamps for festival nights.' },
  { m: 3500, id: 'mandap', name: 'Mandap', line: 'The pillared hall where everyone gathers.' },
  { m: 5000, id: 'ghant', name: 'Ghant', line: 'The bell you ring on your way to darshan.' }
]
type Fish = { m: number; seconds: number; start: number; size?: number; back?: boolean; turtle?: boolean; body?: string; fin?: string; spot?: string }
const KOI = { body: '#fff4ea', fin: '#ffd9c2', spot: '#ff7a3c' }
const GOLDFISH = { body: '#ffa630', fin: '#ff7d1f', spot: '#ffd27a' }
const FISH: Fish[] = [
  { m: -560, seconds: 26, start: 0.35, size: 54, ...KOI },
  { m: 260, seconds: 21, start: 0.7, size: 46, back: true, ...GOLDFISH },
  { m: 640, seconds: 30, start: 0.15, size: 60, ...KOI },
  { m: 1560, seconds: 34, start: 0.5, turtle: true },
  { m: 2650, seconds: 24, start: 0.2, size: 50, back: true, ...KOI },
  { m: 2980, seconds: 28, start: 0.6, size: 42, ...GOLDFISH },
  { m: 4200, seconds: 27, start: 0.4, size: 56, ...GOLDFISH },
  { m: 4480, seconds: 33, start: 0.8, size: 48, back: true, ...KOI },
  { m: 5700, seconds: 38, start: 0.3, turtle: true, back: true }
]
const BUBBLES = Array.from({ length: 26 }, (_, i) => ({ m: 120 + i * 262, left: 10 + (i * 37) % 78, size: 6 + (i * 5) % 11 }))
const lampX = (row: number, lamp: number) => 180 - 22 - row * 11 + ((lamp - 0.5) * (44 + row * 22)) / (row + 2)

const root = ref<HTMLElement | null>(null)
const world = ref<HTMLElement | null>(null)
let height = 0
/** Metres down, or null at the surface with the temple in view. */
let depth: number | null = null
let frame = 0
let observer: ResizeObserver | undefined

/** The world hangs from the waterline, 60% down the scene. */
function cameraFor(metres: number | null) {
  return metres == null ? 0 : height * 0.6 + worldY(metres) - props.diverY
}

function place(camera: number) {
  if (world.value) world.value.style.transform = `translate3d(0, ${-camera}px, 0)`
}

function jump(metres: number | null) {
  cancelAnimationFrame(frame)
  depth = metres
  place(cameraFor(metres))
  emit('depth', metres ?? 0)
}

const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2

/** Moves the camera down to a depth, ringing out each tier line as it goes by. */
function sink(metres: number): Promise<void> {
  cancelAnimationFrame(frame)
  const from = depth
  const startMetres = from ?? 0
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const points = (metres - startMetres) / SAGAR_METRES_PER_POINT
  const lines = SAGAR_TIERS.map(tier => startMetres + tier.points * SAGAR_METRES_PER_POINT)
  if (still || document.visibilityState === 'hidden' || (from != null && points <= 0)) {
    jump(metres)
    return Promise.resolve()
  }
  const length = from == null ? 1900 : 900 + points * 20
  const started = performance.now()
  let passed = 0
  return new Promise((resolve) => {
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - started) / length))
      const eased = easeInOut(t)
      const start = cameraFor(from)
      place(start + (cameraFor(metres) - start) * eased)
      const at = startMetres + (metres - startMetres) * eased
      emit('depth', at)
      while (from != null && passed < lines.length && at >= lines[passed]! - 0.5) emit('cross', passed++)
      if (t < 1) {
        frame = requestAnimationFrame(step)
        return
      }
      depth = metres
      resolve()
    }
    frame = requestAnimationFrame(step)
  })
}

function measure() {
  height = root.value?.clientHeight || 0
}

onMounted(() => {
  measure()
  observer = new ResizeObserver(() => {
    measure()
    place(cameraFor(depth))
  })
  observer.observe(root.value!)
})
watch(() => props.diverY, () => place(cameraFor(depth)))
onUnmounted(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
})

defineExpose({ jump, sink })
</script>

<style scoped>
.sagar-sky {
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: size;
  background: linear-gradient(#2c7fd0, #7cbdec 38%, #ffe6bd 60%);
}
.sagar-sun {
  position: absolute;
  top: 27%;
  left: 50%;
  width: 380px;
  height: 380px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(255, 240, 180, 0.95) 0 16%, rgba(255, 214, 120, 0.45) 34%, transparent 68%);
  transform: translate(-50%, -30%);
}
.sagar-world {
  position: absolute;
  top: 60%;
  left: 0;
  right: 0;
  height: 0;
  will-change: transform;
}
.sagar-world > * {
  position: absolute;
}
.sagar-cloud {
  opacity: 0.9;
  animation: sagar-drift 18s ease-in-out infinite alternate;
}
.sagar-cloud-b {
  animation-duration: 25s;
  opacity: 0.8;
}
.sagar-temple {
  /* The drawing's waterline is 292 of its 372 units down. */
  left: 50%;
  width: min(92%, 420px, 58cqh);
  transform: translate(-50%, -78.5%);
}
.sagar-bob {
  animation: sagar-bob 5s ease-in-out infinite alternate;
}
.sagar-water {
  inset-inline: 0;
  top: 0;
  background: linear-gradient(
    rgba(82, 199, 214, 0.5) 0,
    rgba(36, 158, 182, 0.72) 60px,
    #1a86a4 130px,
    #0e6b90 560px,
    #0d5484 1060px,
    #143f7a 1610px,
    #26306f 2310px,
    #3a1f6b 3060px,
    #45125f 3700px,
    #5b1746 4060px,
    #3d0a2c
  );
}
.sagar-wave {
  top: -11px;
  left: -100px;
  width: calc(100% + 200px);
  min-width: 1200px;
  height: 22px;
  animation: sagar-wave 7s linear infinite;
}
.sagar-wave-b {
  top: -5px;
  animation-duration: 11s;
  animation-direction: reverse;
}
.sagar-lamp {
  top: -20px;
  width: 30px;
  animation: sagar-bob 3.5s ease-in-out infinite alternate;
}
.sagar-pillar {
  top: 60px;
  width: 26px;
  opacity: 0.3;
  background:
    repeating-linear-gradient(transparent 0 150px, #f3d9a8 150px 156px, #8f6a3a 156px 159px, #f3d9a8 159px 176px, #8f6a3a 176px 179px, #f3d9a8 179px 186px),
    repeating-linear-gradient(90deg, #e6cb9b 0 5px, #ae8b57 5px 7px);
}
.sagar-pillar-left { left: 0; }
.sagar-pillar-right { right: 0; }
.sagar-ghat {
  top: 46px;
  width: min(24%, 150px);
  height: 460px;
  opacity: 0.75;
}
.sagar-ghat-left { left: 0; }
.sagar-ghat-right {
  right: 0;
  transform: scaleX(-1);
}
.sagar-swim {
  left: 0;
  width: 100%;
  animation: sagar-swim linear infinite;
}
.sagar-swim-back {
  animation-name: sagar-swim-back;
}
.sagar-bubbles {
  border: 1.5px solid rgba(255, 255, 255, 0.5);
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.12);
  animation: sagar-rise 7s linear infinite;
}
.sagar-mark,
.sagar-doors {
  left: 50%;
  width: min(84%, 380px);
  color: #fff;
  text-align: center;
  transform: translateX(-50%);
}
.sagar-mark {
  opacity: 0.92;
}
.sagar-art {
  display: block;
  width: 100%;
  overflow: visible;
}
.sagar-mark p,
.sagar-doors p {
  margin-top: 8px;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
}
.sagar-mark strong,
.sagar-doors strong {
  display: block;
  font-size: 0.875rem;
  color: #ffe08a;
}
.sagar-flame {
  animation: sagar-flicker 1.4s ease-in-out infinite alternate;
}
.sagar-ghant {
  transform-origin: 180px 0;
  animation: sagar-swing 3s ease-in-out infinite alternate;
}
.sagar-glow {
  transform-origin: 180px 210px;
  animation: sagar-glow 3.4s ease-in-out infinite alternate;
}
.sagar-line {
  inset-inline: 0 56px;
  border-top: 2px dashed currentColor;
  opacity: 0.75;
}
.sagar-line span {
  position: absolute;
  top: -13px;
  left: 14px;
  padding: 3px 10px;
  border-radius: 9999px;
  background: #14264f;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
}
.sagar-line-hit {
  opacity: 1;
  border-top-style: solid;
  filter: drop-shadow(0 0 8px currentColor);
}
.sagar-ruler {
  right: 0;
  width: 54px;
  background: repeating-linear-gradient(rgba(255, 255, 255, 0.55) 0 1px, transparent 1px 50px) right / 12px 100% no-repeat;
}
.sagar-ruler span {
  position: absolute;
  right: 18px;
  color: rgba(255, 255, 255, 0.75);
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  transform: translateY(-50%);
}
@keyframes sagar-bob {
  from { transform: translateY(-4px) rotate(-0.7deg); }
  to { transform: translateY(5px) rotate(0.7deg); }
}
@keyframes sagar-drift {
  to { transform: translateX(26px); }
}
@keyframes sagar-wave {
  to { transform: translateX(100px); }
}
@keyframes sagar-swim {
  from { transform: translateX(-100px); }
  to { transform: translateX(calc(100% + 100px)); }
}
@keyframes sagar-swim-back {
  from { transform: translateX(calc(100% + 100px)) scaleX(-1); }
  to { transform: translateX(-100px) scaleX(-1); }
}
@keyframes sagar-rise {
  from { transform: translateY(60px); opacity: 0; }
  30% { opacity: 1; }
  to { transform: translateY(-90px); opacity: 0; }
}
@keyframes sagar-flicker {
  from { opacity: 0.65; }
  to { opacity: 1; }
}
@keyframes sagar-swing {
  from { transform: rotate(-5deg); }
  to { transform: rotate(5deg); }
}
@keyframes sagar-glow {
  from { transform: scale(0.94); }
  to { transform: scale(1.06); }
}
@media (prefers-reduced-motion: reduce) {
  .sagar-sky *,
  .sagar-sky {
    animation: none !important;
  }
}
</style>
