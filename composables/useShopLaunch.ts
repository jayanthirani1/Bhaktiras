import { getCurrentInstance } from 'vue'

/**
 * The Shop's opening countdown (Shop settings → Shop opening).
 *
 * Until `launchAt` the Shop shows a countdown instead of the catalogue, the
 * nav carries a SOON tag, the homepage banner counts down, and checkout is
 * closed — the order function refuses live orders before then too, so the
 * countdown is a lock, not only a poster. At zero everything flips by itself,
 * without a reload, and "just opened" stays true for a while after.
 *
 * One clock ticks for the whole app while anything that shows the countdown
 * is mounted, not one timer per component.
 */
const JUST_OPENED_MS = 12 * 60 * 60 * 1000

let tickers = 0
let timer: ReturnType<typeof setInterval> | null = null

export function useShopLaunch() {
  const { settings, load } = useShopSettings()
  const now = useState<number>('shop-launch-now', () => Date.now())

  if (import.meta.client && getCurrentInstance()) {
    onMounted(() => {
      now.value = Date.now()
      tickers++
      if (!timer) timer = setInterval(() => { now.value = Date.now() }, 1000)
    })
    onBeforeUnmount(() => {
      tickers = Math.max(0, tickers - 1)
      if (!tickers && timer) {
        clearInterval(timer)
        timer = null
      }
    })
  }

  const launchAt = computed(() => settings.value.launchAt)
  /** Milliseconds until opening; 0 once open or with no opening time set. */
  const msLeft = computed(() => launchAt.value ? Math.max(0, launchAt.value.getTime() - now.value) : 0)
  const pending = computed(() => msLeft.value > 0)
  const justOpened = computed(() => !!launchAt.value && !pending.value && now.value - launchAt.value.getTime() < JUST_OPENED_MS)
  const preview = computed(() => settings.value.launchPreview)

  return { settings, load, now, launchAt, msLeft, pending, justOpened, preview }
}
