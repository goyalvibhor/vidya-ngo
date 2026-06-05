/**
 * placement.ts — Track 2: Entry placement algorithm (pure logic).
 *
 * The entry placement is a short auto-checked assessment the volunteer runs
 * with the child at onboarding.  It tests the child on a few independent
 * items from each topic (in rank order) and identifies their demonstrated level.
 *
 * All functions here are pure — no Supabase, no sessionStorage, no React.
 * They are unit-testable in Node.js.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface TopicResult {
  topicId: string
  topicRank: number
  gradeEquivalent: number
  /** true when the child met the per-topic pass threshold */
  passed: boolean
}

export interface DemonstratedLevel {
  topicId: string
  gradeEquivalent: number
}

// ── Configurable constants ────────────────────────────────────────────────────

/** Items shown per topic in the placement (default: 2). */
export const PLACEMENT_ITEMS_PER_TOPIC = 2

/**
 * Minimum correct answers (out of PLACEMENT_ITEMS_PER_TOPIC) to "pass" a topic.
 * Default: 1 — the child just needs to get at least one right.
 * Keeping it low avoids under-placing a child due to a single careless error.
 */
export const PLACEMENT_PASS_THRESHOLD = 1

/** Stop testing after this many consecutive failed topics. */
export const PLACEMENT_MAX_CONSECUTIVE_FAIL = 2

// ── Pure helpers ──────────────────────────────────────────────────────────────

/**
 * A topic is considered "passed" in the placement when the child answers
 * at least `threshold` out of `total` items correctly.
 */
export function isTopicPassed(
  correct: number,
  total: number,
  threshold: number = PLACEMENT_PASS_THRESHOLD,
): boolean {
  return total > 0 && correct >= threshold
}

/**
 * Stop the placement early when the last `maxConsecutiveFail` topics were all
 * failed.  There is no point testing higher topics if the child can't do these.
 */
export function shouldStopEarly(
  results: TopicResult[],
  maxConsecutiveFail: number = PLACEMENT_MAX_CONSECUTIVE_FAIL,
): boolean {
  if (results.length < maxConsecutiveFail) return false
  return results.slice(-maxConsecutiveFail).every(r => !r.passed)
}

/**
 * Compute the demonstrated level from a completed placement.
 *
 * The demonstrated level is the highest-ranked topic the child passed.
 * If no topics were passed (child failed everything), fall back to the
 * first topic in the ladder (the floor) — we still need a valid topic_id
 * for the placement record.
 *
 * @param results         Topic results in rank order (ascending).
 * @param fallbackTopicId The id of rank-1 topic (the floor of the ladder).
 * @param fallbackGrade   grade_equivalent of the fallback topic.
 */
export function computeDemonstratedLevel(
  results: TopicResult[],
  fallbackTopicId: string,
  fallbackGrade: number = 1,
): DemonstratedLevel {
  let best: TopicResult | null = null
  for (const r of results) {
    if (r.passed && (!best || r.topicRank > best.topicRank)) {
      best = r
    }
  }
  if (!best) {
    return { topicId: fallbackTopicId, gradeEquivalent: fallbackGrade }
  }
  return { topicId: best.topicId, gradeEquivalent: best.gradeEquivalent }
}

/**
 * Return the i18n key for the gap encouragement message.
 *
 * The messages are intentionally positive and forward-looking (SPEC §3):
 * "framing is 'here's where we'll get you to,' not 'your child is behind.'"
 */
export function gapMessageKey(gap: number): string {
  if (gap <= 0) return 'track2.placement.gap.at_grade'
  if (gap === 1) return 'track2.placement.gap.gap_1'
  return 'track2.placement.gap.gap_2_plus'
}

/**
 * Gap = enrolled_grade - demonstrated_grade, clamped to ≥ 0.
 * Re-exported from placement for use at the placement result screen without
 * importing from numeracyChecker separately.
 */
export function placementGap(enrolledGrade: number, demonstratedGrade: number): number {
  return Math.max(0, enrolledGrade - demonstratedGrade)
}
