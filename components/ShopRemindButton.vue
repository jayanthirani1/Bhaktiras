<template>
  <NuxtLink
    v-if="!isLoggedIn"
    to="/login?redirect=/shop"
    :class="classes"
  >
    <IconBell class="h-4 w-4 text-[#FDC500]" aria-hidden="true" />
    {{ label }}
  </NuxtLink>
  <button v-else type="button" :class="classes" :disabled="push.busy.value || isOn" @click="turnOn">
    <IconBellCheck v-if="isOn" class="h-4 w-4 text-[#FDC500]" aria-hidden="true" />
    <IconBell v-else class="h-4 w-4 text-[#FDC500]" aria-hidden="true" />
    {{ isOn ? 'Reminder on' : push.busy.value ? 'Turning on…' : label }}
  </button>
  <p v-if="message" role="status" class="basis-full text-center text-xs text-[hsl(var(--muted-foreground))]">{{ message }}</p>
</template>

<script setup lang="ts">
import { IconBell, IconBellCheck } from '@tabler/icons-vue'

/**
 * "Remind me": turns on announcement notifications, which is what the
 * "The shop is now open" push goes to. Signed out, it asks for sign-in first;
 * on an iPhone not yet added to the Home Screen it says so, since iOS only
 * allows notifications for installed web apps.
 */
const props = withDefaults(defineProps<{ label?: string; variant?: 'solid' | 'outline' }>(), { label: 'Remind me', variant: 'solid' })

const { isLoggedIn } = useAuth()
const push = usePushNotifications()
const message = ref('')

const isOn = computed(() => push.enabled.value && push.topics.value.includes('announcements'))
const classes = computed(() => [
  'inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold disabled:opacity-80',
  props.variant === 'solid'
    ? 'bg-[hsl(var(--primary))] text-white'
    : 'border border-[hsl(var(--golden-200))] bg-white text-[hsl(var(--primary))]'
])

async function turnOn() {
  message.value = ''
  if (push.needsHomeScreen.value) {
    message.value = 'On iPhone, add Bhaktiras to your Home Screen first (Share → Add to Home Screen), then tap Remind me there.'
    return
  }
  try {
    if (push.enabled.value) await push.setTopicEnabled('announcements', true)
    else await push.enable('announcements')
    message.value = 'We will let you know the moment the shop opens.'
  } catch (error) {
    message.value = error instanceof Error ? error.message : 'Notifications could not be turned on.'
  }
}
</script>
