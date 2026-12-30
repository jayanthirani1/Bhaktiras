<template>
  <button
    type="button"
    class="sagar-diver-drop"
    aria-label="Say Swaminarayan"
    @pointerdown.prevent
    @click="chant"
  >
    <Transition name="sagar-bubble">
      <span v-if="speaking" class="sagar-bubble" aria-hidden="true">Swaminarayan</span>
    </Transition>
    <span class="sr-only" role="status">{{ speaking ? 'Swaminarayan' : '' }}</span>
    <!-- Keyed by taps, so each one plays the wobble from the start. -->
    <span :key="taps" class="sagar-nectar" :class="{ 'sagar-nectar-tapped': taps }">
      <!-- The same drop as NectarIcon, drawn large enough to need light on it. -->
      <svg viewBox="217.8 304.8 11 16.2" width="60" height="88" overflow="visible" aria-hidden="true">
        <defs>
          <radialGradient id="sagar-nectar-gold" cx="0.36" cy="0.6" r="0.72">
            <stop offset="0" stop-color="#fff0a8" /><stop offset="0.4" stop-color="#fdc500" /><stop offset="1" stop-color="#e58a00" />
          </radialGradient>
        </defs>
        <path
          d="M226.69,316.91c-1.27,3.25-5.18,3.52-6.97.62-.29-.46-.49-.93-.58-1.37-.85-4.05,2.72-6.24,3.88-10.36.96,4.07,5.16,6.73,3.79,10.74-.04.12-.08.24-.12.36Z"
          fill="url(#sagar-nectar-gold)" stroke="#fff6d8" stroke-width="0.5" stroke-linejoin="round"
        />
        <path d="M220.6 315.9q-.3-1.9 1-3.6" fill="none" stroke="#fff" stroke-width="0.75" stroke-linecap="round" opacity="0.9" />
        <circle cx="221.2" cy="317.4" r="0.42" fill="#fff" opacity="0.9" />
      </svg>
    </span>
  </button>
</template>

<script setup lang="ts">
/**
 * A drop of nectar from the Bhaktiras logo, sinking into the sagar for you. Tap
 * it and it wobbles, glows and says "Swaminarayan". Tapping must not take focus
 * from the answer box, or the phone's keyboard would close mid-question.
 */
const sound = useGameSound()
const taps = ref(0)
const speaking = ref(false)
let hide: ReturnType<typeof setTimeout> | undefined

/** Only an Indian voice says the name properly, so other voices are left silent. */
const SPOKEN: Array<[RegExp, string]> = [
  [/^gu/i, 'સ્વામિનારાયણ'],
  [/^hi/i, 'स्वामिनारायण'],
  [/^en[-_]IN/i, 'Swaminarayan']
]

function speak() {
  try {
    if (sound.muted.value || !window.speechSynthesis) return
    const voices = window.speechSynthesis.getVoices()
    for (const [lang, text] of SPOKEN) {
      const voice = voices.find(item => lang.test(item.lang))
      if (!voice) continue
      const line = new SpeechSynthesisUtterance(text)
      line.voice = voice
      line.lang = voice.lang
      line.rate = 0.9
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(line)
      return
    }
  } catch {}
}

function chant() {
  taps.value++
  speaking.value = true
  sound.play('temple-bell')
  sound.buzz(15)
  speak()
  clearTimeout(hide)
  hide = setTimeout(() => { speaking.value = false }, 1800)
}

onMounted(() => {
  // Chrome loads voices late, and only once they have been asked for.
  try { window.speechSynthesis?.getVoices() } catch {}
})
onUnmounted(() => clearTimeout(hide))
</script>

<style scoped>
.sagar-diver-drop {
  position: relative;
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  border-radius: 9999px;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.sagar-nectar {
  position: relative;
  display: block;
  transform-origin: 50% 70%;
}
.sagar-nectar::before {
  content: '';
  position: absolute;
  top: 60%;
  left: 50%;
  width: 150px;
  height: 150px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(255, 222, 140, 0.55), rgba(255, 230, 180, 0.13) 46%, rgba(255, 238, 210, 0) 70%);
  transform: translate(-50%, -50%);
}
.sagar-nectar svg {
  position: relative;
  filter: drop-shadow(0 6px 10px rgba(8, 10, 40, 0.5));
}
.sagar-nectar-tapped {
  animation: sagar-wobble 0.9s ease-out;
}
.sagar-nectar-tapped::before {
  animation: sagar-shine 1.8s ease-out;
}
.sagar-bubble {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  z-index: 1;
  padding: 7px 14px;
  border-radius: 9999px;
  background: #fffdf5;
  color: #7a1030;
  font-size: 0.9375rem;
  font-weight: 700;
  white-space: nowrap;
  transform: translateX(-50%);
  box-shadow: 0 8px 20px -8px rgba(8, 10, 40, 0.6);
}
.sagar-bubble::after {
  content: '';
  position: absolute;
  top: calc(100% - 5px);
  left: 50%;
  width: 11px;
  height: 11px;
  background: inherit;
  transform: translateX(-50%) rotate(45deg);
}
.sagar-bubble-enter-active,
.sagar-bubble-leave-active {
  transition: opacity 0.2s ease, transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.sagar-bubble-enter-from,
.sagar-bubble-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px) scale(0.8);
}
@keyframes sagar-wobble {
  15% { transform: scale(1.2, 0.82); }
  35% { transform: scale(0.86, 1.16); }
  55% { transform: scale(1.09, 0.93); }
  75% { transform: scale(0.96, 1.04); }
}
@keyframes sagar-shine {
  25% { transform: translate(-50%, -50%) scale(1.7); }
}
@media (prefers-reduced-motion: reduce) {
  .sagar-nectar-tapped,
  .sagar-nectar-tapped::before {
    animation: none;
  }
}
</style>
