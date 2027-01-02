import { canReloadOnReturn, isBusyPath } from '~/utils/appFreshness'

/**
 * Keeps an app that is left open up to date.
 *
 * A phone can hold the same page open for days, and nothing in it ever asked
 * the server again: a section switched on in Admin, or a whole new build,
 * stayed invisible until the app was fully closed. Now, when someone comes back
 * to the app and every few minutes while it is on screen, it asks for:
 *
 * - the admin's settings (sections, navigation, the Shop's opening time), which
 *   are applied on the spot;
 * - the version the site is serving. A newer one needs a reload, which waits
 *   for a moment that loses nothing: coming back to a page that is only read,
 *   or moving on from one page to the next. Never in the middle of a game, the
 *   basket, a form or admin (`utils/appFreshness.ts`).
 */
const CHECK_EVERY_MS = 5 * 60_000
/** Flicking between apps should not ask again each time. */
const MIN_GAP_MS = 30_000
const RELOADED_FOR_KEY = 'bhaktiras:reloaded-for'

export default defineNuxtPlugin(() => {
  if (import.meta.dev) return

  // Captured here: the checks run from listeners, long outside Nuxt's context.
  const router = useRouter()
  const ownVersion = useRuntimeConfig().public.buildVersion
  const { refreshContent } = useSiteContent()
  const shopVisible = useShopVisible()
  const { load: loadShopSettings } = useShopSettings()

  let lastCheck = Date.now()
  let newVersion = ''
  let reloading = false

  const currentPath = () => router.currentRoute.value.path

  /**
   * Once per version, whatever happens. While a release rolls out, old and new
   * servers both answer for a minute, and a page must not bounce between them.
   * With storage blocked there is no way to remember, so no reload either.
   */
  function reloadOnce() {
    if (reloading || !newVersion) return
    try {
      if (sessionStorage.getItem(RELOADED_FOR_KEY) === newVersion) return
      sessionStorage.setItem(RELOADED_FOR_KEY, newVersion)
    } catch {
      return
    }
    reloading = true
    window.location.reload()
  }

  /** A sheet open over the page, such as logging a niyam from the homepage, counts as busy. */
  const sheetIsOpen = () => !!document.querySelector('[aria-modal="true"]')

  async function findNewVersion() {
    if (!ownVersion) return
    try {
      const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
      if (!response.ok) return
      const { version } = await response.json() as { version?: unknown }
      newVersion = typeof version === 'string' && version !== ownVersion ? version : ''
    } catch {
      // Offline, or mid-release. The next check asks again.
    }
  }

  async function refreshSettings() {
    if (isBusyPath(currentPath())) return
    await refreshContent(() => !isBusyPath(currentPath()))
    if (shopVisible.value) await loadShopSettings(true)
  }

  async function check(returning: boolean) {
    if (document.visibilityState !== 'visible' || Date.now() - lastCheck < MIN_GAP_MS) return
    lastCheck = Date.now()
    await Promise.all([findNewVersion(), refreshSettings()])
    if (returning && canReloadOnReturn(currentPath()) && !sheetIsOpen()) reloadOnce()
  }

  document.addEventListener('visibilitychange', () => { void check(true) })
  // Back/forward cache: the page is restored wholesale, without a load.
  window.addEventListener('pageshow', (event) => { if (event.persisted) void check(true) })
  window.setInterval(() => { void check(false) }, CHECK_EVERY_MS)

  // Leaving a game or a form is left alone too: its result may still be saving.
  router.afterEach((to, from, failure) => {
    if (failure || to.path === from.path || isBusyPath(from.path) || to.path.startsWith('/admin')) return
    reloadOnce()
  })
})
