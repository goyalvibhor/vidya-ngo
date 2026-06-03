// Type-only imports — erased at compile time, safe for the standalone tsc test build
export interface AssessmentRow { id: string; child_id: string; level_id: string; kind: string; taken_at: string; client_ts: number; synced_at: number | null }
export interface Level { id: string; subject_id: string; name: string; rank: number }

export type LevelMovement = 'up' | 'same' | 'down' | 'first'

/**
 * Derive whether the child moved up, stayed, or moved down since
 * their second-to-last assessment. Returns 'first' when only one
 * assessment exists (no comparison is possible yet).
 *
 * @param assessments All assessments for this child, newest-first.
 * @param levelById   Map of level id → Level (for rank lookup).
 */
export function computeMovement(
  assessments: AssessmentRow[],
  levelById: Map<string, Level>
): LevelMovement {
  if (assessments.length === 0) return 'first'
  if (assessments.length === 1) return 'first'

  const latest = levelById.get(assessments[0].level_id)
  const previous = levelById.get(assessments[1].level_id)

  if (!latest || !previous) return 'first'

  if (latest.rank > previous.rank) return 'up'
  if (latest.rank < previous.rank) return 'down'
  return 'same'
}

/**
 * Count progress rows completed in the last 7 days.
 */
export function getWeeklyLessonCount(
  progressRows: { status: string; client_ts: number }[]
): number {
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  return progressRows.filter(
    p => p.status === 'completed' && p.client_ts >= oneWeekAgo
  ).length
}

/**
 * Build the plain-language headline string key + interpolation params
 * for use with t().
 */
export function buildHeadlineKey(
  movement: LevelMovement,
  fromLevelName: string | undefined,
  toLevelName: string | undefined
): { key: string; params: Record<string, string> } {
  switch (movement) {
    case 'up':
      return {
        key: 'volunteer.progress.moved_up',
        params: { from: fromLevelName ?? '', to: toLevelName ?? '' },
      }
    case 'down':
      return {
        key: 'volunteer.progress.moved_down',
        params: { from: fromLevelName ?? '', to: toLevelName ?? '' },
      }
    case 'same':
      return {
        key: 'volunteer.progress.same',
        params: { level: toLevelName ?? '' },
      }
    case 'first':
    default:
      return {
        key: 'volunteer.progress.first',
        params: { level: toLevelName ?? '' },
      }
  }
}
