/** Plain snapshot of Firebase user (avoids storing Firebase User object which can trigger cross-origin errors in Vue reactivity). */
export interface AuthUserSnapshot {
  uid: string
  email: string | null
  displayName: string | null
  providerIds: string[]
}

export interface AdminRecord {
  /** Document ID = Firebase Auth UID (userRef) */
  id: string
  name: string
  active: boolean
}

export interface TimelineMedia {
  type: 'image' | 'video'
  url: string
  caption?: string
}

export interface TimelineItem {
  id: string
  year: string
  date?: string
  title: string
  description: string
  imageUrl?: string | null
  videoUrl?: string | null
  media?: TimelineMedia[]
}

export interface Event {
  id: string
  title: string
  date: string
  description: string
  posterUrl?: string | null
  flickrAlbumId?: string | null
  time?: string
  isLive?: boolean
}

export type BugReportStatus = 'open' | 'resolved' | 'closed'

export interface BugReport {
  id: string
  title: string
  description: string
  pageUrl?: string | null
  contactEmail?: string | null
  status: BugReportStatus
  createdAt?: { seconds?: number; nanoseconds?: number } | Date
  resolvedAt?: { seconds?: number; nanoseconds?: number } | Date | null
  closedAt?: { seconds?: number; nanoseconds?: number } | Date | null
}

export interface CrosswordClue {
  number: number
  direction: 'across' | 'down'
  clue: string
  answer: string
  /** Optional fixed start cell for mini / curated grids. */
  row?: number
  col?: number
}

export interface CrosswordPuzzle {
  id: string
  title: string
  clues: CrosswordClue[]
  published?: boolean
  /**
   * Fixed grid size, in cells, for generated puzzles. Set only when every clue
   * carries a position and the board is meant to render at that exact size.
   * Absent for admin-authored puzzles, which crop to their own bounding box.
   */
  size?: number
}

export interface WordleWordDoc {
  id: string
  word: string
}

export interface WordleDailyDoc {
  id: string
  word: string
}

export type GameWordTarget = 'wordle' | 'crossword'

export interface GameWordEntry {
  id: string
  /** ASCII A–Z answer used by the game engines. */
  answer: string
  /** Human-friendly spelling, which may contain spaces or diacritics. */
  display: string
  clue: string
  category: string
  source: string
  games: GameWordTarget[]
  /**
   * For an admin edit of a built-in word: the original built-in `answer` this
   * entry supersedes. Held rather than the built-in id because regenerating
   * satsangWordBank.json renumbers ids but keeps answers stable.
   */
  replaces?: string
}

/**
 * The five reactions a wall post can carry. Stable slugs rather than the emoji
 * themselves, because the emoji is presentation and these are map keys in
 * Firestore and in the security rules.
 */
export type CommunityReactionKey = 'like' | 'love' | 'smile' | 'honey' | 'strength'

/** Reaction tallies on a wall post. Counts only — never who. */
export type CommunityReactionCounts = Partial<Record<CommunityReactionKey, number>>

export interface GratitudeMessage {
  id: string
  name: string
  message: string
  prompt?: string | null
  anonymous?: boolean
  /**
   * Live tallies, derived from `gratitudeReactionVotes` by the security rules:
   * a browser may only move a count by the one step its own vote just took.
   */
  reactions?: CommunityReactionCounts
  createdAt?: { seconds: number; nanoseconds: number } | Date
}

/**
 * One person's reaction to one post, kept apart from the post so the wall can
 * show a number without showing a name. Doc ID is `{postId}_{userId}`.
 */
export interface CommunityReactionVote {
  id: string
  postId: string
  userId: string
  key: CommunityReactionKey
  createdAt?: FirestoreTimestampLike
}

export interface YajmanOpportunity {
  id: string
  title: string
  detail: string
  amount?: string | null
  contactUrl?: string | null
  active?: boolean
  order?: number
}

export type FirestoreTimestampLike = { seconds: number; nanoseconds: number } | Date

export type NiyamSubmissionStatus = 'approved' | 'pending' | 'rejected'

/**
 * How a devotee adds to a niyam.
 *
 * - `count` — a number they have done since last time (malas, stotras).
 * - `checkin` — one tap is one attendance; a number field would be silly for
 *   "I came to the mandir".
 */
export type NiyamInputMode = 'count' | 'checkin'

/** Morning or evening sabha for Daily Darshan check-ins. */
export type MandirCheckinSlot = 'morning' | 'evening'

/** Which glyph `NiyamIcon` draws for a niyam. */
export type NiyamIconKey = 'mala' | 'stotra' | 'mandir' | 'path' | 'dandvat' | 'niyam'

/**
 * Where a challenge in the list came from. `default` means it is one of the
 * five niyams in `data/niyamChallenges.ts` that no admin has published to
 * Firestore yet — it renders so the page is never blank, but it cannot take
 * entries, because the security rules require the challenge document to exist.
 */
export type NiyamChallengeOrigin = 'default' | 'stored'

/**
 * An admin-set community goal — "10,000 malas between now and Patotsav".
 * Every devotee submits what they have actually done and the approved entries
 * ladder up into one shared total, so the sangat finishes the goal together.
 */
export interface NiyamChallenge {
  id: string
  title: string
  detail: string
  /** Plural noun used in totals, e.g. "malas". */
  unit: string
  /** Singular form, e.g. "mala". */
  unitSingular: string
  target: number
  startAt: FirestoreTimestampLike | null
  endAt: FirestoreTimestampLike | null
  active: boolean
  order?: number
  /**
   * A single entry at or below this counts straight away. Anything larger is
   * held as `pending` until an admin approves it, so one implausible number
   * can never move the community total on its own.
   */
  autoApproveMax: number
  /** Hard ceiling — the form and the security rules both refuse anything above it. */
  maxPerSubmission: number
  /** How the add-form behaves. Defaults to `count`. */
  inputMode?: NiyamInputMode
  /** One-tap amounts offered above the number field, smallest first. */
  presets?: number[]
  /** What counts as one — "all five chapters make one full path". */
  hint?: string
  /**
   * The one line of plain English under the niyam's name on the board —
   * "recitations of the Namavali". Falls back to `NIYAM_GLOSS_BY_ICON`.
   */
  gloss?: string
  /**
   * Where the words are. Some niyams are a recitation, and a devotee who wants
   * to keep one needs the text in front of them before a counter is any use.
   * Rendered as an external link on the card's detail and log sheets.
   */
  resourceUrl?: string
  /** Link text for `resourceUrl`; falls back to a generic label. */
  resourceLabel?: string
  /**
   * In-app document from `niyamDocuments`. Takes precedence over `resourceUrl`
   * when set — the devotee reads the text here and can log from that page.
   */
  resourceDocumentId?: string
  icon?: NiyamIconKey
  /** Runtime only; never written to Firestore. */
  origin?: NiyamChallengeOrigin
  createdAt?: FirestoreTimestampLike
  updatedAt?: FirestoreTimestampLike
}

/**
 * Bilingual reading text linked from a niyam — stotra, path, or other sadhana
 * the devotee needs beside the counter.
 */
export interface NiyamDocumentChapter {
  id: string
  /** Optional heading shown on the reading page. */
  title?: string
  bodyEnglish: string
  bodyGujarati: string
}

/** Where a reading appears: continuous Nitya scroll vs general / niyam-linked texts. */
export type NiyamDocumentSection = 'nitya' | 'general'

export interface NiyamDocument {
  id: string
  title: string
  bodyEnglish: string
  bodyGujarati: string
  /** When present, the reader paginates these instead of the top-level body. */
  chapters?: NiyamDocumentChapter[]
  /** Optional audio — uploaded file (in-app player) or external link. */
  audioUrl?: string
  /** How `audioUrl` should be presented. Missing values are inferred from the URL. */
  audioKind?: 'file' | 'link'
  /**
   * `nitya` — listed on /nitya-niyams continuous reader.
   * `general` — linked from a niyam or used elsewhere; not in that scroll.
   */
  section: NiyamDocumentSection
  active: boolean
  order?: number
  createdAt?: FirestoreTimestampLike
  updatedAt?: FirestoreTimestampLike
}

export interface NiyamSubmission {
  id: string
  challengeId: string
  userId: string
  userName: string
  amount: number
  note?: string | null
  status: NiyamSubmissionStatus
  /** `${challengeId}__${status}` — lets a single equality filter serve every queue query. */
  statusKey: string
  /** `${userId}__${challengeId}` — the same trick for "my entries". */
  userChallengeKey: string
  /** UK calendar day the entry was made, YYYY-MM-DD. */
  dayKey: string
  createdAt?: FirestoreTimestampLike
  reviewedAt?: FirestoreTimestampLike | null
  reviewedBy?: string | null
  reviewNote?: string | null
  /** Manual check-in away from mandir — which sabha this entry is for. */
  checkinSlot?: MandirCheckinSlot | null
  /** Set when an admin credited this entry to the devotee (missed auto check-in, etc.). */
  adminCredited?: boolean
  /** A count an admin copied in from paper, filed under `OFFLINE_USER_ID`. In the total, never on the leaderboard. */
  offline?: boolean
}

/**
 * Community totals for one challenge. Derived by the `syncNiyamChallengeTotals`
 * trigger from the submissions themselves — never written from a browser, so
 * the number on the progress bar is one nobody can type in directly.
 */
export interface NiyamChallengeStats {
  challengeId: string
  approvedTotal: number
  pendingTotal: number
  approvedCount: number
  pendingCount: number
  participants: number
  /**
   * Approved amount per UK day, `YYYY-MM-DD` → count, kept for the last two
   * weeks by the trigger. It is what "the sangat added 1,240 today" is read
   * from: against a ten lakh target the all-time total barely moves, and this
   * is the number that visibly does. Absent until the trigger has written once.
   */
  dailyTotals?: Record<string, number>
  /** How much of `approvedTotal` came from offline entries, which belong to no devotee. */
  offlineTotal?: number
  updatedAt?: FirestoreTimestampLike
}

/** Per-person rollup at `niyamChallenges/{challengeId}/contributors/{uid}`. */
export interface NiyamContributor {
  id: string
  userId: string
  userName: string
  approvedTotal: number
  pendingTotal: number
  submissionCount: number
  lastSubmittedAt?: FirestoreTimestampLike
  updatedAt?: FirestoreTimestampLike
}

export type LegalSlug = 'privacy' | 'policy'

export interface SitePage {
  id: LegalSlug | string
  title: string
  body: string
  updatedAt?: { seconds: number; nanoseconds: number } | Date
}

export type SiteIconKey =
  | 'journey'
  | 'events'
  | 'community'
  | 'seva'
  | 'niyams'
  | 'games'
  | 'yajman'
  | 'donate'
  | 'home'
  | 'shop'

export interface HomeTileContent {
  id: string
  title: string
  desc: string
  href: string
  icon: SiteIconKey
  external?: boolean
  active?: boolean
  order?: number
}

export interface NavItemContent {
  id: string
  label: string
  href: string
  icon: SiteIconKey
  external?: boolean
  active?: boolean
  order?: number
  showInDesktopNav?: boolean
  showInMobileNav?: boolean
  mobilePrimary?: boolean
}

export interface CommunityPromptContent {
  id: string
  text: string
  active?: boolean
  order?: number
}

export interface SevaTeamContent {
  id: string
  name: string
  summary: string
  description: string
  active?: boolean
  order?: number
}

/** An app section an admin can switch off, resolved against the code catalogue. */
export interface SiteSectionContent {
  id: string
  label: string
  description: string
  /** Route prefixes this section owns — anything underneath one is gated with it. */
  paths: string[]
  visible: boolean
  order: number
}

/** What is actually stored per section: the switch, nothing else. */
export interface SiteSectionVisibility {
  id: string
  visible: boolean
}

/**
 * Every sentence the niyams area shows that is not part of an individual niyam.
 * The niyam's own words — title, detail, hint, unit — live on its document; this
 * is the surrounding page, sheet and leaderboard prose, so an admin can reword
 * the whole section without a deploy. A blank value falls back to the code
 * default in `data/niyamCopy.ts`.
 */
export type NiyamCopyContent = Record<string, string>

export interface SiteContentSettings {
  id: string
  homeTiles: HomeTileContent[]
  /** Revision of DEFAULT_HOME_TILES this document's homeTiles were saved against. */
  homeTilesRevision?: number
  navItems: NavItemContent[]
  /** Revision of DEFAULT_NAV_ITEMS this document's navItems were saved against. */
  navItemsRevision?: number
  communityPrompts: CommunityPromptContent[]
  sevaHeading: string
  sevaIntro: string
  sevaTeams: SevaTeamContent[]
  /** Which app sections are switched on. */
  sections: SiteSectionContent[]
  /** Editable prose for the niyams area, keyed by `NIYAM_COPY_FIELDS`. */
  niyamCopy: NiyamCopyContent
  updatedAt?: { seconds?: number; nanoseconds?: number } | Date
}

export interface VolunteerRole {
  id: string
  role: string
  timeSlot: string
  isFilled: boolean
}

export interface TimeCapsuleMessage {
  id: string
  message: string
  submittedAt?: { seconds: number; nanoseconds: number } | Date
}

export type GameLeaderboardId =
  | 'wordle'
  | 'one-percent'
  | 'mini-crossword'
  | 'connections'
  | 'surya-chandra'
  | 'ras-rani'
  | 'bhakti-sagar'

/** Retired Surya Chandra score/crown game id — read as an alias only. */
export type LegacyGameLeaderboardId = 'bhakti-marg'

export interface GameScoreEntry {
  id: string
  game: GameLeaderboardId
  dateId: string
  userId: string
  userName: string
  userEmail?: string
  score: number
  /** Elapsed time in milliseconds when relevant (Wordle, Crossword, 1% Club). */
  timeMs?: number
  detail?: string
  completedAt?: { seconds?: number; nanoseconds?: number } | Date
}

export interface OnePercentQuestion {
  id: string
  /** Hardness label shown on the show ladder, e.g. 90 → 1. */
  percent: number
  question: string
  options: string[]
  correctAnswer: string
  order?: number
  /** Vachnamrut prakaran, e.g. gadhada-i. */
  section?: string
  /** Daily pack id, e.g. sarangpur-a. */
  packId?: string
  /** Reference such as “Gadhada I – 1”. */
  source?: string
  dateId?: string | null
}

export interface ConnectionsGroup {
  title: string
  words: string[]
  /** 0 (yellow/easiest) through 3 (purple/hardest). */
  difficulty: 0 | 1 | 2 | 3
}

export interface ConnectionsPuzzle {
  id: string
  title: string
  dateId?: string | null
  groups: ConnectionsGroup[]
  published?: boolean
}

export interface RasRaniRegion {
  id: string
  name: string
  color: string
  meaning?: string
}

export type RasRaniDifficulty = 'easy' | 'medium' | 'hard'

export interface RasRaniPuzzle {
  id: string
  title: string
  dateId?: string | null
  gridSize: number
  /** Player-facing tier for the daily Easy → Medium → Difficult rotation. */
  difficulty?: RasRaniDifficulty
  regionGrid: string[][]
  regions: RasRaniRegion[]
  solution: Array<[number, number]>
  published?: boolean
}

export interface PlayStreakRecord {
  id: string
  userId: string
  userName: string
  currentStreak: number
  longestStreak: number
  lastVisitDate: string
  updatedAt?: { seconds?: number; nanoseconds?: number } | Date
}

export interface UserAchievementUnlock {
  unlockedAt?: { seconds?: number; nanoseconds?: number } | Date
  guesses?: number
  timeMs?: number
  score?: number
  mistakes?: number
  longestStreak?: number
  clubStreak?: number
}

export interface UserAchievementsRecord {
  id: string
  userId: string
  achievements: Record<string, UserAchievementUnlock>
  onePercentClubCurrentStreak?: number
  onePercentClubLongestStreak?: number
  onePercentClubLastDate?: string
  stats?: Record<string, number | string>
  updatedAt?: { seconds?: number; nanoseconds?: number } | Date
}

export interface AchievementCrownRecord {
  id: string
  holderUserId: string
  holderName: string
  game: GameLeaderboardId | string
  metric: string
  /** Monthly crowns only count within this UK YYYY-MM. */
  monthId?: string
  scope?: 'monthly' | 'all-time' | string
  value: number
  guesses?: number
  timeMs?: number
  score?: number
  hintsUsed?: number
  mistakes?: number
  longestStreak?: number
  updatedAt?: { seconds?: number; nanoseconds?: number } | Date
}

/** A recorded mandir visit for the personal "Visit Mandir" niyam. */
export interface MandirVisit {
  id: string
  userId: string
  /** UK calendar day the visit was recorded, YYYY-MM-DD. */
  dateKey: string
  /** How the visit was recorded: auto (geolocation) or manual (button tap). */
  source: 'auto' | 'manual'
  createdAt?: FirestoreTimestampLike
}


// ---------------------------------------------------------------------------
// Shop — souvenir pre-orders. See the Shop section of PROJECT-MAP.md.
// ---------------------------------------------------------------------------

/** Adult and child sizes are priced differently; nothing else is. */
export type ShopSizeGroup = 'adult' | 'child'

export interface ShopSize {
  label: string
  group: ShopSizeGroup
}

export interface ShopProduct {
  id: string
  name: string
  description: string
  category: string
  /** Download URLs, first one is the cover photo. */
  images: string[]
  /** Empty for a one-size item (a water bottle, a Lego set). */
  sizes: ShopSize[]
  /** Pence. The price of a one-size item, or of every adult size. */
  price: number
  /** Pence. Only meaningful when the product has child sizes. */
  childPrice: number | null
  /** The pre-order window. Either end may be open. */
  opensAt: Date | null
  closesAt: Date | null
  /** Shown in the shop at all. A hidden product keeps its orders. */
  active: boolean
  order: number
}

export type ShopOrderStatus = 'awaiting_payment' | 'paid' | 'cancelled'

export interface ShopOrderItem {
  productId: string
  name: string
  category: string
  size: string | null
  group: ShopSizeGroup | null
  /** Pence, as it was when the line was added. */
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface ShopOrderHistoryEntry {
  at: Date | null
  byName: string
  action: string
  detail?: string
}

export interface ShopOrder {
  /** Document ID and payment reference, e.g. BRSHOP-0042. */
  id: string
  reference: string
  number: number
  userId: string
  customer: { name: string; email: string; phone: string }
  note: string
  items: ShopOrderItem[]
  /** Pence. */
  total: number
  status: ShopOrderStatus
  paidAt: Date | null
  paidBy: string | null
  termsVersion: string
  /** Placed on the test site: a BRTEST- reference, left out of totals. */
  test: boolean
  createdAt: Date | null
  updatedAt: Date | null
  history: ShopOrderHistoryEntry[]
}

/** `shopSettings/main`. Blank copy fields fall back to `data/shop.ts`. */
export interface ShopSettings {
  bankAccountName: string
  bankName: string
  sortCode: string
  accountNumber: string
  intro: string
  paymentInstructions: string
  collectionInfo: string
  terms: string
  /** One size chart image for the shop (https URL), or ''. */
  sizeGuideUrl: string
  /**
   * The Shop's opening time. Until then devotees see a countdown and cannot
   * order (the order function refuses too); null opens it straight away.
   */
  launchAt: Date | null
  /** The countdown's headline. Blank falls back to the code default. */
  launchHeadline: string
  /** How products look before opening. */
  launchPreview: ShopLaunchPreview
}

/**
 * mystery: blurred photos, names and prices hidden. peek: everything shown,
 * no ordering. hidden: the countdown alone.
 */
export type ShopLaunchPreview = 'mystery' | 'peek' | 'hidden'

export interface ShopStaffRecord {
  id: string
  name: string
  email: string
  active: boolean
}

/** One line in the basket, before an order exists. */
export interface ShopBasketLine {
  productId: string
  size: string | null
  /** Which of a same-named adult and child size; null for a one-size item. */
  group: ShopSizeGroup | null
  quantity: number
}
