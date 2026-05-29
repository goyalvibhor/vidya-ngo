export interface AssessmentLevelResult {
  level_id: string
  rank: number
  passed: boolean
}

/**
 * Returns the level_id of the highest level the child passed,
 * or fallbackLevelId (typically Beginner) if no level was passed.
 */
export function computePlacementLevel(
  results: AssessmentLevelResult[],
  fallbackLevelId: string
): string {
  let best: AssessmentLevelResult | null = null
  for (const r of results) {
    if (r.passed && (!best || r.rank > best.rank)) best = r
  }
  return best?.level_id ?? fallbackLevelId
}

/**
 * Returns the rank delta (endline minus baseline), or null if either is missing.
 * Positive = improvement, 0 = no change, negative = regression.
 */
export function computeLevelMovement(
  baselineRank: number | null,
  endlineRank: number | null
): number | null {
  if (baselineRank === null || endlineRank === null) return null
  return endlineRank - baselineRank
}
