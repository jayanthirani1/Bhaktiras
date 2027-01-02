<template>
  <div class="relative flex items-center justify-center overflow-hidden bg-[hsl(var(--golden-100))]">
    <!-- The product's own photo, blurred past recognition, so the colours hint
         at what is coming. Scaled up so the blur does not leave soft edges. -->
    <img
      v-if="product.images[0]"
      :src="product.images[0]"
      alt=""
      class="absolute inset-0 h-full w-full scale-125 object-cover opacity-80 blur-xl"
      loading="lazy"
      draggable="false"
    >
    <span class="relative font-display text-5xl text-[hsl(var(--primary))]" aria-hidden="true">?</span>
    <span v-if="badge" class="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[hsl(var(--primary))] px-3 py-1 text-xs font-semibold text-white">{{ badge }}</span>
  </div>
</template>

<script setup lang="ts">
import type { ShopProduct } from '~/types'

defineProps<{ product: ShopProduct; badge?: string }>()
</script>
