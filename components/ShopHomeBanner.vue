<template>
  <!-- Before opening: the countdown card, to build up to the launch. -->
  <section v-if="shopVisible && launchPending" class="mx-auto mb-8 max-w-2xl px-4">
    <NuxtLink to="/shop" class="block rounded-3xl bg-[hsl(var(--primary))] p-5 text-white">
      <span class="flex items-center gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FDC500] text-[hsl(var(--primary))]">
          <IconShoppingBag class="h-5 w-5" />
        </span>
        <span class="min-w-0">
          <span class="block text-xs font-bold uppercase tracking-[0.16em] text-[#FDC500]">New · Souvenir Shop</span>
          <span class="mt-0.5 block text-lg font-bold leading-snug">{{ teaser }}</span>
        </span>
      </span>
      <span class="mt-4 flex items-center justify-between gap-3 border-t border-white/20 pt-3">
        <span class="text-sm text-[hsl(var(--golden-100))]">
          Opens in <strong class="text-lg tabular-nums text-white" aria-hidden="true">{{ countdownClock(msLeft) }}</strong>
          <span class="sr-only">{{ launchAt ? formatLaunch(launchAt) : '' }}</span>
        </span>
        <span class="shrink-0 text-sm font-semibold text-[#FDC500]">{{ preview === 'hidden' ? 'See more →' : 'Sneak peek →' }}</span>
      </span>
    </NuxtLink>
  </section>

  <section v-else-if="shopVisible && openCount" class="mx-auto mb-8 max-w-2xl px-4">
    <NuxtLink
      to="/shop"
      class="flex items-center gap-4 rounded-2xl border border-[hsl(var(--golden-300))] bg-[hsl(var(--golden-50))] p-4 transition-colors hover:border-[hsl(var(--golden-500))]"
    >
      <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white">
        <IconShoppingBag class="h-6 w-6" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="block font-display text-lg font-semibold leading-snug text-[hsl(var(--primary))]">
          {{ justOpened ? 'The Shop is open!' : 'Souvenir pre-orders are open' }}
        </span>
        <span class="block text-sm text-[hsl(var(--muted-foreground))]">
          {{ openCount }} item{{ openCount === 1 ? '' : 's' }} to pre-order<template v-if="closesSoonest"> · first closes {{ formatShopDate(closesSoonest) }}</template>
        </span>
      </span>
      <IconChevronRight class="h-5 w-5 shrink-0 text-[hsl(var(--primary))]" />
    </NuxtLink>
  </section>
</template>

<script setup lang="ts">
import { IconChevronRight, IconShoppingBag } from '@tabler/icons-vue'
import { countdownClock, formatLaunch, formatShopDate, windowState } from '~/data/shop'

/**
 * The homepage's pointer to the Shop: a live countdown before it opens, then
 * "pre-orders are open" while anything can be ordered. It reads nothing until
 * the Shop is switched on, so a hidden shop costs the homepage no Firestore read.
 */
const shopVisible = useShopVisible()
const { products, load } = useShopProducts()
const { load: loadSettings, launchAt, msLeft, pending: launchPending, justOpened, preview } = useShopLaunch()

const open = computed(() => products.value.filter(product => windowState(product) === 'open'))
const openCount = computed(() => open.value.length)
const closesSoonest = computed(() => {
  const dates = open.value.map(product => product.closesAt).filter((date): date is Date => !!date)
  return dates.length ? new Date(Math.min(...dates.map(date => date.getTime()))) : null
})

const teaser = computed(() => {
  const count = products.value.length
  if (preview.value === 'mystery' && count) return `${count} mystery item${count === 1 ? '' : 's'}. Revealed soon.`
  if (preview.value === 'peek' && count) return `${count} souvenir${count === 1 ? '' : 's'} coming soon.`
  return 'Something special is coming.'
})

watch(shopVisible, (visible) => {
  if (!visible) return
  void load()
  void loadSettings()
}, { immediate: true })
</script>
