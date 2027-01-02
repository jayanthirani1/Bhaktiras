<template>
  <section v-if="launchAt" aria-labelledby="shop-launch-heading" class="space-y-4">
    <div class="space-y-1.5">
      <p class="text-xs font-bold uppercase tracking-[0.16em] text-[hsl(var(--golden-900))]">Souvenir Shop</p>
      <h1 id="shop-launch-heading" class="text-3xl font-bold leading-tight text-[hsl(var(--primary))] md:text-4xl">{{ settings.launchHeadline }}</h1>
      <p class="text-sm text-[hsl(var(--muted-foreground))]">
        <template v-if="preview === 'mystery'">Patotsav souvenirs, revealed {{ formatLaunch(launchAt) }}.</template>
        <template v-else>Opens {{ formatLaunch(launchAt) }}.</template>
      </p>
    </div>

    <!-- Same tiles as the homepage's utsav countdown. The live numbers are
         hidden from screen readers, which would read out every second; the
         sentence above says when. -->
    <div class="grid grid-cols-4 gap-2" aria-hidden="true">
      <div v-for="unit in units" :key="unit.label" class="card-surface flex h-16 flex-col items-center justify-center">
        <span class="text-2xl font-bold tabular-nums text-[hsl(var(--primary))]">{{ unit.value }}</span>
        <span class="text-[10px] font-semibold uppercase tracking-[0.1em] text-[hsl(var(--muted-foreground))]">{{ unit.label }}</span>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <ShopRemindButton />
      <ShopShareButton label="Share" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { countdownParts, formatLaunch } from '~/data/shop'

const { settings, launchAt, msLeft, preview } = useShopLaunch()

const units = computed(() => {
  const parts = countdownParts(msLeft.value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    { label: 'Days', value: pad(parts.days) },
    { label: 'Hours', value: pad(parts.hours) },
    { label: 'Mins', value: pad(parts.minutes) },
    { label: 'Secs', value: pad(parts.seconds) }
  ]
})
</script>
