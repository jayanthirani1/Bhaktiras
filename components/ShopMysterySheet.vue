<template>
  <NiyamSheet :open="!!product" :title="`Mystery item ${index + 1}`" :subtitle="subtitle" @close="emit('close')">
    <div v-if="product" class="space-y-4">
      <ShopMysteryImage :product="product" :badge="launchAt ? `Revealed in ${countdownShort(msLeft)}` : ''" class="aspect-[4/3] w-full rounded-2xl" />
      <p class="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
        Its name, photos, price and sizes are revealed when the shop opens<template v-if="launchAt"> on {{ formatLaunch(launchAt) }}</template>.
        Set a reminder so you are first in.
      </p>
    </div>
    <template #footer>
      <div class="flex flex-wrap gap-2">
        <ShopShareButton label="Share" />
        <ShopRemindButton />
      </div>
    </template>
  </NiyamSheet>
</template>

<script setup lang="ts">
import type { ShopProduct } from '~/types'
import { countdownShort, formatLaunch } from '~/data/shop'

const props = defineProps<{ product: ShopProduct | null; index: number }>()
const emit = defineEmits<{ close: [] }>()
const { launchAt, msLeft } = useShopLaunch()

/** Category, and whether there are children's sizes: enough to plan, not to spoil. */
const subtitle = computed(() => {
  const product = props.product
  if (!product) return ''
  const adult = product.sizes.some(size => size.group === 'adult')
  const child = product.sizes.some(size => size.group === 'child')
  const sizes = adult && child ? ' · adult & child sizes' : child ? ' · child sizes' : ''
  return `${product.category}${sizes}`
})
</script>
