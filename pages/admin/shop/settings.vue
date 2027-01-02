<template>
  <form class="max-w-3xl space-y-4" @submit.prevent="save">
    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

    <!-- The opening countdown: the Shop is visible, counting down, but closed. -->
    <section class="admin-panel space-y-4">
      <div>
        <h2 class="font-display text-lg font-semibold text-[hsl(var(--primary))]">Shop opening</h2>
        <p class="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          Until the opening time, devotees see a countdown instead of the shop and cannot order. It opens by itself at that time.
        </p>
      </div>

      <label class="flex items-center justify-between gap-3 text-sm font-semibold text-[hsl(var(--primary))]">
        Countdown before opening
        <input v-model="launchOn" type="checkbox" class="h-5 w-5 rounded">
      </label>

      <template v-if="launchOn">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="admin-label" for="s-launch-at">Opens at</label>
            <input id="s-launch-at" v-model="launchInput" type="datetime-local" class="admin-input" required>
            <p class="mt-1 text-xs text-[hsl(var(--muted-foreground))]">In your own time zone (UK time for the mandir).</p>
          </div>
          <div>
            <label class="admin-label" for="s-launch-headline">Countdown headline</label>
            <input id="s-launch-headline" v-model="form.launchHeadline" maxlength="120" class="admin-input" :placeholder="DEFAULT_SHOP_SETTINGS.launchHeadline">
          </div>
        </div>

        <fieldset class="space-y-2">
          <legend class="admin-label">Before opening, products show as</legend>
          <label v-for="option in SHOP_LAUNCH_PREVIEWS" :key="option.id" class="flex items-start gap-3 text-sm">
            <input v-model="form.launchPreview" type="radio" name="launch-preview" :value="option.id" class="mt-0.5 h-4 w-4">
            <span><strong class="text-[hsl(var(--primary))]">{{ option.label }}</strong> <span class="text-[hsl(var(--muted-foreground))]">· {{ option.hint }}</span></span>
          </label>
        </fieldset>
      </template>

      <p class="rounded-lg border border-[hsl(var(--golden-200))] bg-[hsl(var(--golden-50))] p-3 text-sm text-[hsl(var(--foreground))]" role="status">
        <strong class="text-[hsl(var(--primary))]">Now:</strong> {{ launchStatus }}
        <span v-if="launchDirty" class="font-semibold text-amber-800"> Save to apply.</span>
      </p>

      <div class="space-y-2">
        <p class="admin-label">Build the hype</p>
        <div class="flex flex-wrap gap-2">
          <NuxtLink v-if="isAdminUser && announceLaunch" :to="announceLaunch" class="admin-btn-secondary">Draft "Opens {{ launchDraftWhen }}"</NuxtLink>
          <NuxtLink v-if="isAdminUser" :to="announceNowOpen" class="admin-btn-secondary">Draft "Now open"</NuxtLink>
          <button type="button" class="admin-btn-secondary" @click="copyWhatsApp">{{ whatsAppCopied ? 'Copied' : 'Copy WhatsApp message' }}</button>
        </div>
        <p class="text-xs text-[hsl(var(--muted-foreground))]">
          Drafts open Push notifications ready to review; nothing is sent until you press Send there. "Remind me" on the countdown signs people up for the "Now open" notification, so send it at opening time.
        </p>
      </div>
    </section>

    <section class="admin-panel space-y-4">
      <div>
        <h2 class="font-display text-lg font-semibold text-[hsl(var(--primary))]">Bank details</h2>
        <p class="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          Shown to a devotee with their payment reference after they order, and on their order page until it is paid.
          Leave blank until the Treasury team confirms them — the shop then says the details will be shared separately.
        </p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div v-for="field in bankFields" :key="field.key">
          <label class="admin-label" :for="`s-${field.key}`">{{ field.label }}</label>
          <input :id="`s-${field.key}`" v-model="form[field.key]" :maxlength="field.maxLength" class="admin-input">
        </div>
      </div>
    </section>

    <section class="admin-panel space-y-3">
      <div>
        <h2 class="font-display text-lg font-semibold text-[hsl(var(--primary))]">Size guide</h2>
        <p class="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          One size chart (adult and child) as an image. A "Size guide" link appears on every product that has sizes.
          Leave empty to hide the link.
        </p>
      </div>
      <AdminImageUpload v-model="form.sizeGuideUrl" folder="shop" />
    </section>

    <section class="admin-panel space-y-4">
      <div>
        <h2 class="font-display text-lg font-semibold text-[hsl(var(--primary))]">Wording</h2>
        <p class="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Clear a box to go back to the standard wording.</p>
      </div>
      <div v-for="field in copyFields" :key="field.key">
        <div class="flex items-center justify-between gap-2">
          <label class="admin-label" :for="`s-${field.key}`">{{ field.label }}</label>
          <button v-if="form[field.key] !== DEFAULT_SHOP_SETTINGS[field.key]" type="button" class="text-xs font-semibold text-[hsl(var(--primary))] underline" @click="form[field.key] = DEFAULT_SHOP_SETTINGS[field.key]">
            Use standard wording
          </button>
        </div>
        <textarea :id="`s-${field.key}`" v-model="form[field.key]" :maxlength="field.maxLength" :rows="field.key === 'terms' ? 9 : 3" class="admin-input" />
      </div>
      <p class="text-xs text-[hsl(var(--muted-foreground))]">
        Each order records which wording of the terms was agreed (currently <span class="font-mono">{{ shopTermsVersion(form) }}</span>).
      </p>
    </section>

    <div class="flex items-center gap-3">
      <button type="submit" class="admin-btn" :disabled="saving">{{ saving ? 'Saving…' : 'Save settings' }}</button>
      <span v-if="saved" class="text-sm font-semibold text-emerald-700">Saved.</span>
    </div>

    <!-- Push notifications are a full-admin tool, so the shop team does not see this. -->
    <section v-if="isAdminUser" class="admin-panel space-y-3">
      <div>
        <h2 class="font-display text-lg font-semibold text-[hsl(var(--primary))]">Announce pre-orders</h2>
        <p class="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          Opens Push notifications with a draft filled in. Nothing is sent until you review it and press Send there.
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <NuxtLink :to="announceOpen" class="admin-btn-secondary">Draft "pre-orders are open"</NuxtLink>
        <NuxtLink v-if="announceClosing" :to="announceClosing" class="admin-btn-secondary">Draft "closing soon"</NuxtLink>
      </div>
    </section>
  </form>
</template>

<script setup lang="ts">
import type { ShopSettings } from '~/types'
import { countdownShort, DEFAULT_SHOP_SETTINGS, formatLaunch, formatLaunchShort, formatShopDate, SHOP_LAUNCH_PREVIEWS, SHOP_SETTINGS_FIELDS, shopTermsVersion, windowState } from '~/data/shop'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { settings, load } = useShopSettings()
const { isAdminUser } = useAdminAccess()
const { products, fetchAll: fetchProducts } = useShopAdminProducts()

/** The soonest a live product stops taking pre-orders, for the reminder draft. */
const soonestClose = computed(() => {
  const now = new Date()
  const dates = products.value
    .filter(product => product.active && windowState(product, now) === 'open' && product.closesAt)
    .map(product => product.closesAt as Date)
  return dates.length ? new Date(Math.min(...dates.map(date => date.getTime()))) : null
})

function draftLink(title: string, body: string) {
  return { path: '/admin/notifications', query: { title, body, url: '/shop', topic: 'announcements' } }
}

const announceOpen = computed(() => draftLink(
  'Souvenir pre-orders are open',
  'Pre-order Patotsav souvenirs in the Bhaktiras app and collect them at the mandir.'
))
const announceClosing = computed(() => soonestClose.value
  ? draftLink(
      'Souvenir pre-orders close soon',
      `Pre-orders close on ${formatShopDate(soonestClose.value)}. Order and pay in time to get yours.`
    )
  : null)
const { saving, error, save: saveSettings } = useShopAdminSettings()
const form = reactive<ShopSettings>({ ...DEFAULT_SHOP_SETTINGS })
const saved = ref(false)

// --- Shop opening -------------------------------------------------------------
const { now } = useShopLaunch()
const { isSectionVisible } = useSiteContent()
const launchOn = ref(false)
const launchInput = ref('')

/** datetime-local wants local time with no zone. */
function toLocalInput(date: Date | null) {
  if (!date) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** The opening time as the form has it now, saved or not. */
const formLaunchAt = computed(() => {
  if (!launchOn.value || !launchInput.value) return null
  const date = new Date(launchInput.value)
  return Number.isNaN(date.getTime()) ? null : date
})

function minuteOf(date: Date | null) {
  return date ? Math.floor(date.getTime() / 60_000) : null
}

const launchDirty = computed(() =>
  // Compared to the minute: that is all the time picker holds.
  minuteOf(formLaunchAt.value) !== minuteOf(settings.value.launchAt)
  || form.launchPreview !== settings.value.launchPreview
  || form.launchHeadline.trim() !== settings.value.launchHeadline)

const launchStatus = computed(() => {
  const at = formLaunchAt.value
  const shopOn = isSectionVisible('shop')
  if (!at || at.getTime() <= now.value) {
    return shopOn
      ? 'The shop is open, with no countdown.'
      : 'No countdown, and the Shop is switched off in Content → Sections.'
  }
  const left = countdownShort(at.getTime() - now.value)
  if (!shopOn) {
    return `Opening set for ${formatLaunch(at)}, but the Shop is switched off in Content → Sections, so nobody sees the countdown yet. Switch it on to start the hype.`
  }
  return `Devotees see the countdown, opening in ${left} (${formatLaunch(at)}). You and the shop team see the full shop with a Preview banner. Orders are refused until then.`
})

const launchDraftWhen = computed(() => formLaunchAt.value ? formatLaunchShort(formLaunchAt.value) : '')
const announceLaunch = computed(() => formLaunchAt.value
  ? draftLink(
      `The Souvenir Shop opens ${launchDraftWhen.value}`,
      `Patotsav souvenirs are revealed ${formatLaunch(formLaunchAt.value)}. Open the Bhaktiras app and tap Remind me so you are first in.`
    )
  : null)
const announceNowOpen = computed(() => draftLink(
  'The Souvenir Shop is open!',
  'Every Patotsav souvenir is revealed. Pre-order now in the Bhaktiras app and collect at the mandir.'
))

const whatsAppCopied = ref(false)
async function copyWhatsApp() {
  const at = formLaunchAt.value
  const link = `${window.location.origin}/shop`
  const text = at
    ? `${form.launchHeadline.trim() || DEFAULT_SHOP_SETTINGS.launchHeadline}. The Bhaktiras souvenir shop opens ${formatLaunch(at)}. Set a reminder: ${link}`
    : `The Bhaktiras souvenir shop is open. Pre-order Patotsav souvenirs and collect them at the mandir: ${link}`
  try {
    await navigator.clipboard.writeText(text)
    whatsAppCopied.value = true
    setTimeout(() => { whatsAppCopied.value = false }, 2000)
  } catch {
    // Clipboard blocked: nothing to do.
  }
}

const bankFields = SHOP_SETTINGS_FIELDS.filter(field => !field.copy)
const copyFields = SHOP_SETTINGS_FIELDS.filter(field => field.copy)

async function save() {
  saved.value = false
  // Wording that matches the code default is stored blank, so a later change
  // to the default still reaches the shop instead of being pinned here.
  if (launchOn.value && !formLaunchAt.value) {
    error.value = 'Choose an opening time, or turn the countdown off.'
    return
  }
  const payload = { ...form, launchAt: formLaunchAt.value }
  for (const field of copyFields) {
    if (payload[field.key].trim() === DEFAULT_SHOP_SETTINGS[field.key]) payload[field.key] = ''
  }
  try {
    await saveSettings(payload)
    await load(true)
    saved.value = true
  } catch {
    // Shown via `error`.
  }
}

onMounted(async () => {
  void fetchProducts()
  await load(true)
  Object.assign(form, settings.value)
  launchOn.value = !!settings.value.launchAt
  launchInput.value = toLocalInput(settings.value.launchAt)
})

useHead({ title: 'Shop settings · Admin' })
</script>
