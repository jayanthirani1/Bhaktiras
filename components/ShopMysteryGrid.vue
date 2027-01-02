<template>
  <section aria-labelledby="sneak-peek-heading">
    <div class="mb-3 flex items-baseline justify-between gap-3">
      <h2 id="sneak-peek-heading" class="font-display text-xl font-semibold text-[hsl(var(--primary))]">Sneak peek</h2>
      <span class="text-xs text-[hsl(var(--muted-foreground))]">{{ products.length }} mystery item{{ products.length === 1 ? '' : 's' }} · tap one</span>
    </div>
    <ul class="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      <li v-for="(product, index) in products" :key="product.id">
        <button type="button" class="card-surface flex h-full w-full flex-col overflow-hidden text-left" @click="emit('open', product, index)">
          <ShopMysteryImage :product="product" class="aspect-[4/3] w-full" />
          <div class="p-3">
            <p class="font-semibold text-[hsl(var(--primary))]">Mystery item {{ index + 1 }}</p>
            <p class="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">{{ product.category }} · £??</p>
          </div>
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { ShopProduct } from '~/types'

/** Before opening, in Mystery mode: blurred photos, no names, no prices. */
defineProps<{ products: ShopProduct[] }>()
const emit = defineEmits<{ open: [product: ShopProduct, index: number] }>()
</script>
