import { getApp } from 'firebase/app'
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  runTransaction,
  updateDoc,
  type DocumentData,
  type Firestore
} from 'firebase/firestore'
import { getFunctions, httpsCallable } from 'firebase/functions'
import type { ShopOrder, ShopOrderItem, ShopOrderStatus, ShopProduct, ShopSettings, ShopStaffRecord } from '~/types'
import { DEFAULT_SHOP_SETTINGS, mapShopOrder, mapShopProduct, SHOP_SETTINGS_DOC_ID, SHOP_SETTINGS_FIELDS, SHOP_STATUS_LABELS } from '~/data/shop'
import { sortProducts } from '~/composables/useShop'

function requireDb(): Firestore {
  const db = import.meta.server ? null : (useNuxtApp().$firebaseDb as Firestore | null)
  if (!db) throw new Error('Firebase not configured')
  return db
}

/** Someone else saved this order after this screen loaded it. */
class OrderChangedError extends Error {
  constructor(reference: string) {
    super(`${reference} was changed by someone else since this list loaded. It has been refreshed: check it and try again.`)
  }
}

/** Status or last-saved time differ from what this screen holds. */
function changedSince(order: ShopOrder, current: DocumentData) {
  const saved = current.updatedAt?.toDate?.()?.getTime?.() ?? null
  return current.status !== order.status || saved !== (order.updatedAt?.getTime() ?? null)
}

function messageOf(error: unknown) {
  if (error instanceof OrderChangedError) return error.message
  const code = typeof error === 'object' && error && 'code' in error ? String((error as { code?: string }).code) : ''
  if (code.endsWith('permission-denied')) return 'You do not have permission to do that. Deploy firestore.rules if this is new.'
  return error instanceof Error ? error.message : String(error)
}

/** Who is acting, for the order's change log. */
function useActorName() {
  const { adminRecord, shopRecord } = useAdminAccess()
  const { user, userName } = useAuth()
  return () => adminRecord.value?.name || shopRecord.value?.name || userName.value || user.value?.email || 'Shop team'
}

export type ShopProductInput = Omit<ShopProduct, 'id'>

export function useShopAdminProducts() {
  const products = ref<ShopProduct[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  async function fetchAll() {
    loading.value = true
    error.value = ''
    try {
      const snap = await getDocs(collection(requireDb(), 'shopProducts'))
      products.value = sortProducts(snap.docs.map(d => mapShopProduct(d.id, d.data())))
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      loading.value = false
    }
  }

  function payload(input: ShopProductInput) {
    return {
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim() || 'Other',
      images: input.images.slice(0, 8),
      sizes: input.sizes.map(size => ({ label: size.label.trim(), group: size.group })).filter(size => size.label),
      price: Math.max(0, Math.round(input.price)),
      childPrice: input.childPrice == null ? null : Math.max(0, Math.round(input.childPrice)),
      opensAt: input.opensAt ? Timestamp.fromDate(input.opensAt) : null,
      closesAt: input.closesAt ? Timestamp.fromDate(input.closesAt) : null,
      active: input.active,
      order: Math.round(input.order) || 0,
      updatedAt: serverTimestamp()
    }
  }

  async function save(id: string | null, input: ShopProductInput): Promise<string> {
    saving.value = true
    error.value = ''
    try {
      const db = requireDb()
      let savedId = id
      if (id) await updateDoc(doc(db, 'shopProducts', id), payload(input))
      else savedId = (await addDoc(collection(db, 'shopProducts'), { ...payload(input), createdAt: serverTimestamp() })).id
      await fetchAll()
      return savedId as string
    } catch (e) {
      error.value = messageOf(e)
      throw e
    } finally {
      saving.value = false
    }
  }

  async function remove(id: string) {
    saving.value = true
    error.value = ''
    try {
      await deleteDoc(doc(requireDb(), 'shopProducts', id))
      await fetchAll()
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      saving.value = false
    }
  }

  return { products, loading, saving, error, fetchAll, save, remove }
}

export function useShopAdminOrders() {
  const orders = ref<ShopOrder[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const actorName = useActorName()

  async function fetchAll() {
    loading.value = true
    error.value = ''
    try {
      const snap = await getDocs(collection(requireDb(), 'shopOrders'))
      orders.value = snap.docs.map(d => mapShopOrder(d.id, d.data())).sort((a, b) => b.number - a.number)
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      loading.value = false
    }
  }

  function historyEntry(action: string, detail?: string) {
    return { at: Timestamp.now(), byName: actorName(), action, ...(detail ? { detail } : {}) }
  }

  /**
   * Every staff change goes through here, in a transaction that first checks
   * the order is still as this screen last saw it. The Souvenir lead and the
   * Treasury team work on the same orders, often at the same time at the
   * mandir; without the check, one person's "Mark paid" could silently undo
   * another's "Cancel". On a clash nothing is written and the list reloads.
   */
  async function write(order: ShopOrder, changes: Record<string, unknown>, action: string, detail?: string) {
    saving.value = true
    error.value = ''
    try {
      const db = requireDb()
      const ref = doc(db, 'shopOrders', order.id)
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref)
        if (!snap.exists() || changedSince(order, snap.data())) throw new OrderChangedError(order.reference)
        tx.update(ref, {
          ...changes,
          updatedAt: serverTimestamp(),
          history: arrayUnion(historyEntry(action, detail))
        })
      })
      await fetchAll()
    } catch (e) {
      error.value = messageOf(e)
      if (e instanceof OrderChangedError) await fetchAll()
      throw e
    } finally {
      saving.value = false
    }
  }

  async function setStatus(order: ShopOrder, status: ShopOrderStatus) {
    if (order.status === status) return
    const changes: Record<string, unknown> = { status }
    if (status === 'paid') {
      changes.paidAt = serverTimestamp()
      changes.paidBy = actorName()
    } else {
      changes.paidAt = null
      changes.paidBy = null
    }
    const action = status === 'paid'
      ? 'Marked paid'
      : status === 'cancelled'
        ? 'Cancelled'
        : order.status === 'cancelled' ? 'Reinstated' : 'Marked unpaid'
    await write(order, changes, action, `${SHOP_STATUS_LABELS[order.status]} → ${SHOP_STATUS_LABELS[status]}`)
  }

  /**
   * Marks several unpaid orders paid in one batch — matching a bank
   * statement at the mandir. Orders already paid or cancelled are skipped, so
   * a stale selection cannot reopen a cancelled order.
   */
  async function markManyPaid(list: ShopOrder[]): Promise<number> {
    const eligible = list.filter(order => order.status === 'awaiting_payment')
    if (!eligible.length) return 0
    saving.value = true
    error.value = ''
    try {
      const db = requireDb()
      const by = actorName()
      let marked = 0
      const skipped: string[] = []
      // A transaction re-reads each order first, so one changed by someone
      // else since this list loaded is skipped rather than overwritten.
      // Transactions hold 500 writes; chunk well under that.
      for (let offset = 0; offset < eligible.length; offset += 100) {
        const chunk = eligible.slice(offset, offset + 100)
        await runTransaction(db, async (tx) => {
          const snaps = await Promise.all(chunk.map(order => tx.get(doc(db, 'shopOrders', order.id))))
          chunk.forEach((order, index) => {
            const snap = snaps[index]
            if (!snap.exists() || changedSince(order, snap.data())) {
              skipped.push(order.reference)
              return
            }
            tx.update(snap.ref, {
              status: 'paid',
              paidAt: serverTimestamp(),
              paidBy: by,
              updatedAt: serverTimestamp(),
              history: arrayUnion(historyEntry('Marked paid', 'Awaiting payment → Paid (bulk)'))
            })
            marked++
          })
        })
      }
      await fetchAll()
      if (skipped.length) {
        error.value = `${skipped.join(', ')} changed since this list loaded and ${skipped.length === 1 ? 'was' : 'were'} not marked paid. Check ${skipped.length === 1 ? 'it' : 'them'} and try again.`
      }
      return marked
    } catch (e) {
      error.value = messageOf(e)
      throw e
    } finally {
      saving.value = false
    }
  }

  async function saveEdits(order: ShopOrder, edits: { customer: ShopOrder['customer']; note: string; items: ShopOrderItem[] }) {
    const items = edits.items
      .filter(item => item.quantity > 0)
      .map(item => ({ ...item, quantity: Math.round(item.quantity), lineTotal: item.unitPrice * Math.round(item.quantity) }))
    const total = items.reduce((sum, item) => sum + item.lineTotal, 0)
    const changed: string[] = []
    if (JSON.stringify(edits.customer) !== JSON.stringify(order.customer)) changed.push('customer details')
    if (edits.note !== order.note) changed.push('note')
    if (JSON.stringify(items) !== JSON.stringify(order.items)) changed.push('items')
    if (!changed.length) return
    await write(
      order,
      { customer: edits.customer, note: edits.note, items, total },
      'Edited',
      `Changed ${changed.join(', ')}${total !== order.total ? ` · total £${(order.total / 100).toFixed(2)} → £${(total / 100).toFixed(2)}` : ''}`
    )
  }

  return { orders, loading, saving, error, fetchAll, setStatus, saveEdits, markManyPaid }
}

export function useShopAdminSettings() {
  const saving = ref(false)
  const error = ref('')

  async function save(settings: ShopSettings) {
    saving.value = true
    error.value = ''
    try {
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() }
      for (const field of SHOP_SETTINGS_FIELDS) payload[field.key] = (settings[field.key] || '').trim().slice(0, field.maxLength)
      const guide = (settings.sizeGuideUrl || '').trim()
      payload.sizeGuideUrl = /^https:\/\//.test(guide) ? guide.slice(0, 1000) : ''
      payload.launchAt = settings.launchAt ? Timestamp.fromDate(settings.launchAt) : null
      // The default headline is stored blank, so rewording it in code still
      // reaches the shop instead of being pinned by a saved copy.
      const headline = (settings.launchHeadline || '').trim().slice(0, 120)
      payload.launchHeadline = headline === DEFAULT_SHOP_SETTINGS.launchHeadline ? '' : headline
      payload.launchPreview = settings.launchPreview
      await setDoc(doc(requireDb(), 'shopSettings', SHOP_SETTINGS_DOC_ID), payload, { merge: true })
    } catch (e) {
      error.value = messageOf(e)
      throw e
    } finally {
      saving.value = false
    }
  }

  return { saving, error, save }
}

/** Admins only: who is on the shop team. */
export function useShopStaff() {
  const staff = ref<ShopStaffRecord[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  async function fetchAll() {
    loading.value = true
    error.value = ''
    try {
      const snap = await getDocs(collection(requireDb(), 'shopStaff'))
      staff.value = snap.docs
        .map(d => ({ id: d.id, name: String(d.data().name || ''), email: String(d.data().email || ''), active: d.data().active !== false }))
        .sort((a, b) => a.name.localeCompare(b.name))
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      loading.value = false
    }
  }

  async function grant(email: string, name: string) {
    saving.value = true
    error.value = ''
    try {
      const call = httpsCallable<{ email: string; name: string }, { uid: string }>(
        getFunctions(getApp(), 'europe-west2'),
        'grantShopAccess'
      )
      await call({ email, name })
      await fetchAll()
    } catch (e) {
      error.value = messageOf(e)
      throw e
    } finally {
      saving.value = false
    }
  }

  async function setActive(member: ShopStaffRecord, active: boolean) {
    saving.value = true
    error.value = ''
    try {
      await updateDoc(doc(requireDb(), 'shopStaff', member.id), { active })
      await fetchAll()
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      saving.value = false
    }
  }

  async function remove(member: ShopStaffRecord) {
    saving.value = true
    error.value = ''
    try {
      await deleteDoc(doc(requireDb(), 'shopStaff', member.id))
      await fetchAll()
    } catch (e) {
      error.value = messageOf(e)
    } finally {
      saving.value = false
    }
  }

  return { staff, loading, saving, error, fetchAll, grant, setActive, remove }
}
