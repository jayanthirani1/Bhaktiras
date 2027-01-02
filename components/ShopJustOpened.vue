<template>
  <section class="relative overflow-hidden rounded-3xl bg-[hsl(var(--primary))] p-5 text-white" aria-labelledby="shop-open-heading">
    <svg aria-hidden="true" class="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 360 140" preserveAspectRatio="none">
      <circle cx="30" cy="20" r="4" fill="#FDC500" /><circle cx="92" cy="112" r="3" fill="#FAE799" />
      <circle cx="170" cy="14" r="5" fill="#FDC500" /><circle cx="250" cy="118" r="3" fill="#FAE799" />
      <circle cx="322" cy="26" r="4" fill="#FDC500" /><rect x="290" y="80" width="8" height="3" fill="#FDC500" transform="rotate(30 294 81)" />
      <rect x="60" y="64" width="8" height="3" fill="#FAE799" transform="rotate(-25 64 65)" />
    </svg>
    <p class="relative text-xs font-bold uppercase tracking-[0.16em] text-[#FDC500]">Revealed · {{ time }}</p>
    <h2 id="shop-open-heading" class="relative mt-1 font-display text-2xl font-semibold text-white">The Shop is open!</h2>
    <p class="relative mt-1 text-sm text-[hsl(var(--golden-100))]">Every souvenir is here. Pre-order and pay to secure yours.</p>
  </section>
</template>

<script setup lang="ts">
import { formatLaunchShort } from '~/data/shop'

/** Shown for a while after opening: the reveal moment from the countdown. */
const { launchAt } = useShopLaunch()
const time = computed(() => launchAt.value ? formatLaunchShort(launchAt.value) : '')
</script>
