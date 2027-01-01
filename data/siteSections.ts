import type { SiteSectionContent, SiteSectionVisibility } from '~/types'

/**
 * The parts of the app an admin can switch off.
 *
 * The catalogue lives in code, not in Firestore: a section is a real page that
 * either exists in this build or does not, so labels, blurbs and routes are
 * owned here and only the on/off switch is stored. That means a stored document
 * can never resurrect a section that has been removed, or hide one behind a
 * stale label, and a section added in a later build simply shows up switched on.
 */
export const SITE_SECTION_CATALOG: Array<Omit<SiteSectionContent, 'visible' | 'order'> & { defaultVisible?: boolean }> = [
  {
    id: 'journey',
    label: 'Our Journey',
    description: 'The year-by-year timeline from 2017 to Patotsav.',
    paths: ['/journey']
  },
  {
    id: 'events',
    label: 'Our Events',
    description: 'Upcoming and past sabhas, posters and Flickr albums.',
    paths: ['/events']
  },
  {
    id: 'community',
    label: 'Our Community',
    description: 'The message wall and its prompt chips.',
    paths: ['/community']
  },
  {
    id: 'seva',
    label: 'Seva',
    description: 'WhatsApp community invite and the volunteer teams.',
    paths: ['/seva']
  },
  {
    id: 'niyams',
    label: 'Our Niyams',
    description: 'Shared niyam challenges and the submission form.',
    paths: ['/niyams']
  },
  {
    id: 'yajman',
    label: 'Yajman Opportunities',
    description: 'Utsav sponsorship opportunities.',
    paths: ['/yajman']
  },
  {
    id: 'darshan',
    label: 'Darshan',
    description: 'The darshan page.',
    paths: ['/darshan']
  },
  {
    id: 'legacy',
    label: 'Legacy',
    description: 'The legacy page.',
    paths: ['/legacy']
  },
  {
    id: 'games',
    label: 'Games',
    description: 'The whole Games area — every game, streaks and achievements.',
    paths: ['/play']
  },
  {
    // One game on its own. Its id is the game's slug, which is how the Games
    // page, the daily count and achievements know to leave it out.
    id: 'bhakti-sagar',
    label: 'Bhakti Sagar',
    description: 'Just this game, daily and unlimited. Scores and medals are kept for when it comes back.',
    paths: ['/play/bhakti-sagar']
  },
  {
    // Ships switched off: the shop opens when the Souvenir team is ready,
    // by an admin turning it on here — not on the deploy that carries it.
    id: 'shop',
    label: 'Shop',
    description: 'Souvenir pre-orders, and My orders on the account page.',
    paths: ['/shop'],
    defaultVisible: false
  },
  {
    id: 'haar-trail',
    label: 'Haar Trail (escape room)',
    description: 'Puzzle 7 of the escape room, hidden behind four quick taps on Seva in the navigation bar.',
    paths: ['/haar']
  }
]

export const SITE_SECTION_IDS = SITE_SECTION_CATALOG.map(section => section.id)

/**
 * Sections that ship switched off are switched on for the test site
 * (`bhaktiras-test`), so a section can be tried before launch. The switch
 * lives in the live database the test site shares, so without this a
 * section still waiting for launch could not be previewed anywhere.
 */
export const PREVIEW_ON_TEST_SITE = SITE_SECTION_CATALOG
  .filter(section => section.defaultVisible === false)
  .map(section => section.id)

export function withTestSitePreview(sections: SiteSectionContent[], isTestSite: boolean): SiteSectionContent[] {
  if (!isTestSite) return sections
  return sections.map(section => PREVIEW_ON_TEST_SITE.includes(section.id) ? { ...section, visible: true } : section)
}

function catalogEntry({ defaultVisible: _defaultVisible, ...section }: (typeof SITE_SECTION_CATALOG)[number]) {
  return { ...section, paths: [...section.paths] }
}

export const DEFAULT_SITE_SECTIONS: SiteSectionContent[] = SITE_SECTION_CATALOG.map((section, index) => ({
  ...catalogEntry(section),
  visible: section.defaultVisible ?? true,
  order: index + 1
}))

/**
 * Merges stored visibility onto the catalogue above.
 *
 * A section with nothing stored against it is visible, so switching a section
 * off is always a deliberate admin action and a fresh database renders the
 * whole site — except a section marked `defaultVisible: false`, which stays
 * off until an admin switches it on.
 */
export function siteSectionsFromSource(raw: unknown): SiteSectionContent[] {
  const stored = new Map<string, boolean>()
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const value = item as Partial<SiteSectionVisibility> | null
      if (!value?.id) continue
      stored.set(String(value.id), value.visible !== false)
    }
  }
  return SITE_SECTION_CATALOG.map((section, index) => ({
    ...catalogEntry(section),
    visible: stored.get(section.id) ?? section.defaultVisible ?? true,
    order: index + 1
  }))
}

/** Only the switch is written back — the rest of a section is code, not content. */
export function siteSectionsWritePayload(sections: SiteSectionContent[]): SiteSectionVisibility[] {
  const chosen = new Map(sections.map(section => [section.id, section.visible !== false]))
  return SITE_SECTION_CATALOG.map(section => ({
    id: section.id,
    visible: chosen.get(section.id) ?? section.defaultVisible ?? true
  }))
}

/** True when `path` is the route itself or sits underneath it. */
export function pathMatchesPrefix(prefix: string, path: string): boolean {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path
  return clean === prefix || clean.startsWith(`${prefix}/`)
}

/** Every section covering a route: a game's own page sits in Games and in that game's section. */
export function sectionsForPath(sections: SiteSectionContent[], path: string): SiteSectionContent[] {
  return sections.filter(section => section.paths.some(prefix => pathMatchesPrefix(prefix, path)))
}

/** The section that decides a route: any one covering it that is switched off wins. */
export function sectionForPath(sections: SiteSectionContent[], path: string): SiteSectionContent | null {
  const covering = sectionsForPath(sections, path)
  return covering.find(section => !section.visible) ?? covering[0] ?? null
}

/**
 * Whether a nav item or homepage tile may be shown. External links are never
 * gated — they do not belong to a section of this app.
 */
export function linkIsVisible(sections: SiteSectionContent[], href: string): boolean {
  if (!href || /^[a-z]+:/i.test(href)) return true
  const section = sectionForPath(sections, href)
  return !section || section.visible
}
