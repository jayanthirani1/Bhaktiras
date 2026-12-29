<template>
  <button
    type="button"
    class="sagar-logo"
    aria-label="Say Swaminarayan"
    @pointerdown.prevent
    @click="chant"
  >
    <Transition name="sagar-bubble">
      <span v-if="speaking" class="sagar-bubble" aria-hidden="true">Swaminarayan</span>
    </Transition>
    <span class="sr-only" role="status">{{ speaking ? 'Swaminarayan' : '' }}</span>
    <!-- Two faces, so the logo is never seen back to front as the coin turns. -->
    <span class="sagar-coin" :style="{ transform: `rotateY(${turns * 720}deg)` }">
      <span class="sagar-face"><img src="/games/bhakti-sagar/mandir-logo.webp" alt="" width="480" height="240" draggable="false"></span>
      <span class="sagar-face sagar-face-back"><img src="/games/bhakti-sagar/mandir-logo.webp" alt="" width="480" height="240" draggable="false"></span>
    </span>
  </button>
</template>

<script setup lang="ts">
/**
 * The mandir's logo, keeping you company on the way down. Tap it and it spins
 * and says "Swaminarayan". Tapping must not take focus from the answer box, or
 * the phone's keyboard would close mid-question.
 */
const sound = useGameSound()
const turns = ref(0)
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
  turns.value++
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
.sagar-logo {
  position: relative;
  display: block;
  width: 76px;
  height: 76px;
  border-radius: 9999px;
  perspective: 420px;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.sagar-coin {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transition: transform 1.3s cubic-bezier(0.2, 0.75, 0.25, 1);
}
.sagar-face {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 28%, #fffdf5 0 45%, #ffe9ad 100%);
  box-shadow: inset 0 0 0 3px #f3b81c, inset 0 0 0 5px #fff4cf, 0 8px 22px -6px rgba(8, 10, 40, 0.65);
  backface-visibility: hidden;
}
.sagar-face-back {
  transform: rotateY(180deg);
}
.sagar-face img {
  width: 84%;
  height: auto;
  margin-top: 2px;
  user-select: none;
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
@media (prefers-reduced-motion: reduce) {
  .sagar-coin {
    transition-duration: 0.01s;
  }
}
</style>
