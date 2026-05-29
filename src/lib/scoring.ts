/**
 * Computes a lesson score as a 0–100 integer.
 * recognizedCount: items the child got right.
 * totalItems: total items in the lesson.
 */
export function computeLessonScore(recognizedCount: number, totalItems: number): number {
  if (totalItems === 0) return 0
  return Math.round((recognizedCount / totalItems) * 100)
}
