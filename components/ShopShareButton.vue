<template>
  <button type="button" :class="classes" @click="share">
    <IconBrandWhatsapp v-if="!canShare" class="h-4 w-4" aria-hidden="true" />
    <IconShare v-else class="h-4 w-4" aria-hidden="true" />
    {{ copied ? 'Link copied' : label }}
  </button>
</template>

<script setup lang="ts">
import { IconBrandWhatsapp, IconShare } from '@tabler/icons-vue'
import { formatLaunch } from '~/data/shop'

/**
 * Share the countdown. The sangat lives on WhatsApp, so where the phone has
 * no share sheet this opens WhatsApp with the message ready.
 */
withDefaults(defineProps<{ label?: string }>(), { label: 'Share on WhatsApp' })

const { launchAt, settings } = useShopLaunch()
const canShare = ref(false)
const copied = ref(false)

onMounted(() => {
  canShare.value = typeof navigator.share === 'function'
})

const classes = 'inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[hsl(var(--golden-200))] bg-white px-4 text-sm font-semibold text-[hsl(var(--primary))]'

function message() {
  const url = `${window.location.origin}/shop`
  const when = launchAt.value ? ` Opens ${formatLaunch(launchAt.value)}.` : ''
  return { url, text: `${settings.value.launchHeadline} — the Bhaktiras souvenir shop.${when}` }
}

async function share() {
  const { url, text } = message()
  if (canShare.value) {
    try {
      await navigator.share({ title: 'Bhaktiras Shop', text, url })
    } catch {
      // Cancelled: nothing to do.
    }
    return
  }
  const opened = window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener')
  if (!opened) {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`)
      copied.value = true
      setTimeout(() => { copied.value = false }, 2000)
    } catch {
      // Nothing more we can do; the link is the page they are on.
    }
  }
}

</script>
