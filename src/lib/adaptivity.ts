export const MASTERY_THRESHOLD = 60

export interface LessonProgress {
  lesson_id: string
  score: number | null
  status: string
}

/**
 * Returns the index of the next lesson to serve, or -1 when all lessons are mastered.
 * Priority order:
 *   1. Unstarted lessons — served in original order.
 *   2. Lessons below MASTERY_THRESHOLD — lowest score first (needs most work).
 *   3. All mastered — returns -1.
 */
export function pickNextLesson(
  lessonIds: string[],
  progress: LessonProgress[]
): number {
  const progressById = new Map(progress.map(p => [p.lesson_id, p]))

  const firstUnstarted = lessonIds.findIndex(id => !progressById.has(id))
  if (firstUnstarted !== -1) return firstUnstarted

  const needsWork = lessonIds
    .map((id, index) => ({ index, score: progressById.get(id)?.score ?? 0 }))
    .filter(item => item.score < MASTERY_THRESHOLD)
    .sort((a, b) => a.score - b.score)

  if (needsWork.length > 0) return needsWork[0].index

  return -1
}
