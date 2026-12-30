<template>
  <p class="text-center leading-none">
    <span class="block text-[1.75rem] font-extrabold tabular-nums tracking-tight">{{ Math.round(metres).toLocaleString('en-GB') }}<span class="ml-1 text-base font-bold text-white/75">m</span></span>
    <span class="mt-1.5 block h-3 text-xs font-bold uppercase tracking-[0.22em] text-[#ffd76a]">{{ secret.includes(loka) ? '' : loka }}</span>
  </p>
</template>

<script setup lang="ts">
import { sagarLoka } from '~/utils/bhaktiSagarDepth'

/** The depth and loka during a dive. It changes on every frame, so it re-renders alone. */
const props = defineProps<{
  at: () => number
  /** Lokas not to name, because the open prompt would accept them. */
  secret: string[]
}>()

const metres = computed(() => props.at())
const loka = computed(() => sagarLoka(metres.value).name)
</script>
