export interface ChildLevelEntry {
  childId: string
  levelId: string | null
}

export interface LevelGroup {
  levelId: string | null
  childIds: string[]
}

/**
 * Groups children by their current Reading level.
 * Children without an assigned level (levelId === null) are placed in a group with levelId null.
 *
 * Cross-site isolation note: in production, the Dexie store is populated only with
 * children from the volunteer's own site via the RLS-scoped Supabase sync pull
 * (see supabase/policies/). This function cannot read data from other sites because
 * that data never reaches the device.
 */
export function groupChildrenByLevel(entries: ChildLevelEntry[]): LevelGroup[] {
  const map = new Map<string | null, string[]>()
  for (const { childId, levelId } of entries) {
    const key = levelId ?? null
    const existing = map.get(key)
    if (existing) {
      existing.push(childId)
    } else {
      map.set(key, [childId])
    }
  }
  return Array.from(map.entries()).map(([levelId, childIds]) => ({ levelId, childIds }))
}
