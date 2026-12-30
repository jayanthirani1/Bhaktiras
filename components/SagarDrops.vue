<template>
  <span class="flex items-center" :style="{ gap: `${size * 0.3}px` }" role="img" :aria-label="label">
    <span
      v-for="(points, i) in drops"
      :key="i"
      class="sagar-drop"
      :class="{ 'sagar-drop-open': i === open, 'sagar-drop-held': points }"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      <NectarIcon :size="size" />
      <NectarIcon v-if="points" class="sagar-drop-fill" :size="size" :style="{ clipPath: `inset(${fillTop(points)}% -20% -5%)` }" />
    </span>
  </span>
</template>

<script setup lang="ts">
/** A dive's prompts as nectar drops, each as full as its answer was rare. */
withDefaults(defineProps<{
  /** Points for each prompt: 0 for a miss, null for one not reached yet. */
  drops: (number | null)[]
  /** The prompt on screen now. */
  open?: number
  size?: number
  label: string
}>(), { open: -1, size: 16 })

/** How far down the drop the nectar starts. Its narrow tip holds little, so 10 points still shows. */
const fillTop = (points: number) => Math.round((100 - points) * 0.72)
</script>

<style scoped>
.sagar-drop {
  position: relative;
  display: block;
  color: rgba(255, 255, 255, 0.32);
}
.sagar-drop-open {
  color: #fff;
  animation: sagar-drop-open 1.1s ease-in-out infinite alternate;
}
.sagar-drop-held {
  filter: drop-shadow(0 0 5px rgba(253, 197, 0, 0.6));
}
.sagar-drop-fill {
  position: absolute;
  inset: 0;
  color: #fdc500;
  animation: sagar-drop-fill 0.7s cubic-bezier(0.2, 1.2, 0.4, 1);
}
@keyframes sagar-drop-open {
  to { transform: translateY(-2px) scale(1.18); }
}
@keyframes sagar-drop-fill {
  from { clip-path: inset(100% -20% -5%); }
}
@media (prefers-reduced-motion: reduce) {
  .sagar-drop-fill,
  .sagar-drop-open {
    animation: none;
  }
}
</style>
