import { getCurrentInstance } from 'vue'
import { doc, getDoc, type Firestore } from 'firebase/firestore'
import type { SiteContentSettings } from '~/types'
import {
  DEFAULT_SITE_CONTENT,
  navItemsAreStale,
  navItemsFromSource,
  siteContentFromDocData,
  SITE_CONTENT_DOC_ID
} from '~/data/siteContent'
import { linkIsVisible, sectionForPath, siteSectionsFromSource, withTestSitePreview } from '~/data/siteSections'

/**
 * Where the admin-controlled shell — the section switches and the nav items —
 * is cached, so a repeat visit paints the right one before Firestore answers.
 *
 * The key still says `gates` because it predates the nav entry: an existing
 * visitor's cache keeps working rather than being dropped on the deploy that
 * widened it.
 */
const SHELL_CACHE_KEY = 'bhaktiras:site-gates'

function getDb(): Firestore | null {
  if (import.meta.server) return null
  return (useNuxtApp().$firebaseDb as Firestore | null) ?? null
}

/**
 * Shared across every caller so a route guard and a component asking at the same
 * moment wait on one request rather than the second returning early with defaults.
 */
let inFlight: Promise<void> | null = null

interface ShellCache {
  sections: Array<{ id: string, visible: boolean }>
  /** Both absent in a cache written before the nav was cached. */
  navItems?: unknown
  navItemsRevision?: number
}

function readShellCache(): ShellCache | null {
  if (import.meta.server || typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(SHELL_CACHE_KEY)
    return raw ? JSON.parse(raw) as ShellCache : null
  } catch {
    return null
  }
}

function writeShellCache(settings: SiteContentSettings) {
  if (import.meta.server || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(SHELL_CACHE_KEY, JSON.stringify({
      sections: settings.sections.map(section => ({ id: section.id, visible: section.visible })),
      navItems: settings.navItems,
      navItemsRevision: settings.navItemsRevision
    }))
  } catch {
    // A full or blocked store just means the first paint waits for Firestore.
  }
}

export function useSiteContent() {
  const content = useState<SiteContentSettings>('site-content', () => ({ ...DEFAULT_SITE_CONTENT }))
  const loading = useState<boolean>('site-content-loading', () => false)
  const ready = useState<boolean>('site-content-ready', () => false)
  const fromCms = useState<boolean>('site-content-from-cms', () => false)

  /**
   * Applies the last known switches and nav straight from localStorage.
   *
   * Without it the shell is wrong for as long as Firestore takes to answer.
   * A hidden section stays on screen, and — because the server renders the code
   * defaults, having no Firebase of its own — the tab bar paints the default
   * items and then visibly swaps one once the CMS lands: on this build the
   * third tab read Events and turned into Seva a moment later. Only the shell
   * is cached; the content still comes from the network, so a stale cache is
   * one paint out of date at worst.
   *
   * A cache older than the current DEFAULT_NAV_ITEMS is ignored for its nav —
   * the same rule `navItemsFromSource` applies to a stored document, so a nav
   * the code has since moved past cannot come back through the cache.
   */
  function applyCachedShell() {
    if (fromCms.value) return false
    const cache = readShellCache()
    if (!cache) return false
    const cachedNav = cache.navItems && !navItemsAreStale(cache.navItemsRevision)
      ? navItemsFromSource(cache.navItems, cache.navItemsRevision)
      : null
    content.value = {
      ...content.value,
      sections: siteSectionsFromSource(cache.sections),
      ...(cachedNav ? { navItems: cachedNav, navItemsRevision: cache.navItemsRevision } : {})
    }
    return true
  }

  /**
   * Static content, but keeping whatever switches are already in hand.
   *
   * Without this, a failed read — or a dev server with no Firebase config —
   * would reset every section to visible a moment after the cached shell was
   * applied, flashing a hidden section back onto the screen and the nav back
   * to the code defaults.
   */
  function fallbackContent(): SiteContentSettings {
    return {
      ...DEFAULT_SITE_CONTENT,
      sections: content.value.sections,
      navItems: content.value.navItems,
      navItemsRevision: content.value.navItemsRevision
    }
  }

  // Paint from cache before mount — do not wait for onMounted or Firestore.
  if (import.meta.client && !fromCms.value && applyCachedShell()) {
    ready.value = true
  }

  async function fetchContent(force = false) {
    if (inFlight && !force) return inFlight
    if (fromCms.value && !force) {
      ready.value = true
      return
    }
    const db = getDb()
    if (!db) {
      // No client SDK on the server, and none in a dev run without Firebase
      // config. Content the server-side read already supplied stands.
      if (fromCms.value) {
        ready.value = true
        return
      }
      content.value = fallbackContent()
      fromCms.value = false
      ready.value = true
      return
    }
    loading.value = true
    inFlight = (async () => {
      try {
        const snap = await getDoc(doc(db, 'siteContent', SITE_CONTENT_DOC_ID))
        if (!snap.exists()) {
          content.value = fallbackContent()
          fromCms.value = false
          return
        }
        content.value = siteContentFromDocData(snap.data())
        fromCms.value = true
        writeShellCache(content.value)
      } catch {
        content.value = fallbackContent()
        fromCms.value = false
      } finally {
        loading.value = false
        ready.value = true
        inFlight = null
      }
    })()
    return inFlight
  }

  /**
   * Reads the admin's settings again in an app that is already open.
   *
   * Unlike `fetchContent`, a failed read changes nothing: what is on screen was
   * right a moment ago. `mayApply` is asked once the answer is in, because the
   * person may have opened a game while it was on its way.
   */
  async function refreshContent(mayApply: () => boolean = () => true) {
    const db = getDb()
    if (!db) return
    try {
      const snap = await getDoc(doc(db, 'siteContent', SITE_CONTENT_DOC_ID))
      if (!snap.exists() || !mayApply()) return
      content.value = siteContentFromDocData(snap.data())
      fromCms.value = true
      writeShellCache(content.value)
    } catch {
      // The next check asks again.
    }
  }

  const isTestSite = useRuntimeConfig().public.appEnv === 'test'
  const sections = computed(() => withTestSitePreview(content.value.sections, isTestSite))

  function isSectionVisible(id: string) {
    return sections.value.find(section => section.id === id)?.visible !== false
  }

  /** The section that owns a route, hidden or not. */
  function sectionFor(path: string) {
    return sectionForPath(sections.value, path)
  }

  /** False when a route sits in a switched-off section. */
  function pathIsVisible(path: string) {
    const section = sectionFor(path)
    return !section || section.visible
  }

  const homeTiles = computed(() => content.value.homeTiles.filter(item =>
    item.active !== false && linkIsVisible(sections.value, item.href)))
  const navItems = computed(() => content.value.navItems.filter(item =>
    item.active !== false && linkIsVisible(sections.value, item.href)))
  const communityPrompts = computed(() => content.value.communityPrompts.filter(item => item.active !== false).map(item => item.text))
  const sevaHeading = computed(() => content.value.sevaHeading)
  const sevaIntro = computed(() => content.value.sevaIntro)
  const sevaTeams = computed(() => content.value.sevaTeams.filter(item => item.active !== false))

  if (getCurrentInstance()) {
    onMounted(() => {
      if (fromCms.value) {
        ready.value = true
        writeShellCache(content.value)
        return
      }
      void fetchContent()
    })
  }

  return {
    content,
    homeTiles,
    navItems,
    communityPrompts,
    sevaHeading,
    sevaIntro,
    sevaTeams,
    sections,
    isSectionVisible,
    sectionFor,
    pathIsVisible,
    loading,
    ready,
    fromCms,
    fetchContent,
    refreshContent
  }
}
