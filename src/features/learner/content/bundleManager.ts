import { db } from '../../../lib/db'
import { DEFAULT_READING_LEVEL_ID, getDefaultBundleForLevel, READING_BUNDLES, type ReadingBundle } from './reading-bundles'

const BUNDLE_STATUS_EVENT = 'vidya-content-bundle-status'

let activeLessonCount = 0

function notifyBundlesChanged() {
  window.dispatchEvent(new Event(BUNDLE_STATUS_EVENT))
}

export function onBundleChange(callback: () => void): () => void {
  window.addEventListener(BUNDLE_STATUS_EVENT, callback)
  return () => window.removeEventListener(BUNDLE_STATUS_EVENT, callback)
}

export async function getCachedReadingBundle(levelId: string | null | undefined): Promise<ReadingBundle> {
  const resolvedLevelId = levelId ?? DEFAULT_READING_LEVEL_ID
  const fallback = getDefaultBundleForLevel(resolvedLevelId)
  const cached = await db.content_bundles.get(fallback.id)
  return (cached?.payload as ReadingBundle | undefined) ?? fallback
}

export async function downloadReadingBundle(levelId: string): Promise<void> {
  const bundle = getDefaultBundleForLevel(levelId)
  await saveOrStageBundle(bundle)
}

export async function ensureReadingBundlesCached(): Promise<void> {
  for (const bundle of READING_BUNDLES) {
    const cached = await db.content_bundles.get(bundle.id)
    if (!cached) {
      await db.content_bundles.put({
        id: bundle.id,
        level_id: bundle.level_id,
        language: bundle.language,
        version: bundle.version,
        payload: bundle,
        downloaded_at: Date.now(),
        pending_payload: null,
        pending_version: null,
      })
    }
  }
  notifyBundlesChanged()
}

export async function checkForReadingBundleUpdates(): Promise<void> {
  if (!navigator.onLine) return
  for (const bundle of READING_BUNDLES) {
    await saveOrStageBundle(bundle)
  }
  notifyBundlesChanged()
}

export async function setLessonBundleActive(active: boolean): Promise<void> {
  activeLessonCount = Math.max(0, activeLessonCount + (active ? 1 : -1))
  if (activeLessonCount === 0) {
    await applyPendingBundleUpdates()
  }
}

export function initReadingBundleUpdates(): void {
  ensureReadingBundlesCached()
  if (navigator.onLine) checkForReadingBundleUpdates()
  window.addEventListener('online', () => checkForReadingBundleUpdates())
  window.setInterval(() => checkForReadingBundleUpdates(), 60000)
}

async function saveOrStageBundle(bundle: ReadingBundle): Promise<void> {
  const cached = await db.content_bundles.get(bundle.id)
  if (cached && cached.version >= bundle.version) return

  if (activeLessonCount > 0 && cached) {
    await db.content_bundles.update(bundle.id, {
      pending_payload: bundle,
      pending_version: bundle.version,
    })
    return
  }

  await db.content_bundles.put({
    id: bundle.id,
    level_id: bundle.level_id,
    language: bundle.language,
    version: bundle.version,
    payload: bundle,
    downloaded_at: Date.now(),
    pending_payload: null,
    pending_version: null,
  })
}

async function applyPendingBundleUpdates(): Promise<void> {
  const pending = await db.content_bundles
    .filter(bundle => Boolean(bundle.pending_payload && bundle.pending_version))
    .toArray()

  for (const row of pending) {
    await db.content_bundles.update(row.id, {
      version: row.pending_version,
      payload: row.pending_payload,
      downloaded_at: Date.now(),
      pending_payload: null,
      pending_version: null,
    })
  }

  if (pending.length) notifyBundlesChanged()
}
