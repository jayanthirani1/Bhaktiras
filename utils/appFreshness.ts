import { isGamePagePath } from '~/utils/gameRoutes'

/**
 * Pages where someone may be part-way through something a reload, or a section
 * disappearing, would lose: a game, the basket, a form, or anything in admin.
 */
const BUSY_PREFIXES = ['/admin', '/haar', '/login', '/signup', '/account', '/gate', '/submit-bug', '/shop/basket', '/niyams', '/community']

/** Pages that are only read, so reloading one as it comes back loses nothing. */
const READ_ONLY_PATHS = ['/', '/shop', '/shop/orders', '/play', '/journey', '/events', '/seva', '/yajman']

function clean(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export function isBusyPath(path: string): boolean {
  const value = clean(path)
  return isGamePagePath(value) || BUSY_PREFIXES.some(prefix => value === prefix || value.startsWith(`${prefix}/`))
}

export function canReloadOnReturn(path: string): boolean {
  return READ_ONLY_PATHS.includes(clean(path))
}
