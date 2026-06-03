// ============================================================================
// numeracyChecker.ts — Track 2: Gap-Closing Numeracy
// Pure logic: auto-checkers for MCQ, numeric, and step items;
// concept mastery and check-test threshold; gap computation.
//
// No React, no IO.  Shared by the learner UI, parent/volunteer views,
// reporting, and unit tests.  Keep this module side-effect-free.
//
// Answer JSONB schemas here must stay in sync with the content seed files
// (supabase/seed/004_* onwards) and with any Supabase check functions.
// ============================================================================

// ── Answer JSONB schemas ──────────────────────────────────────────────────────

export interface McqAnswer {
  /** Display text for each choice (3–4 options) */
  options: string[]
  /** 0-based index of the correct option */
  correct_index: number
  /** Shown to the child after a wrong answer on guided items; omit on independent */
  hint?: string
}

export interface NumericAnswer {
  /** Expected integer value */
  value: number
  /** Hint for guided items */
  hint?: string
}

export interface StepEntry {
  /** Sub-question shown to the child for this step */
  prompt: string
  /** Expected numeric value for this step */
  value: number
  /** Shown when the child gets this specific step wrong (guided items) */
  hint?: string
  /** Explanation shown proactively for worked-example steps — never omit for worked_example */
  explanation?: string
  /** Per-step audio URL (audio-first: child hears each step aloud) */
  audio_url?: string
}

export interface StepAnswer {
  steps: StepEntry[]
  /** Overall hint shown before any per-step hint (guided items) */
  hint?: string
}

export type AnswerSchema = McqAnswer | NumericAnswer | StepAnswer

// ── Response types (what the child submits) ───────────────────────────────────

export type McqResponse     = { selected_index: number }
export type NumericResponse = { value: number }
/** values[i] is the child's answer for steps[i] */
export type StepResponse    = { values: number[] }
export type GivenResponse   = McqResponse | NumericResponse | StepResponse

// ── Check result ──────────────────────────────────────────────────────────────

export interface CheckResult {
  correct: boolean
  /**
   * Step items only: 0-based index of the first wrong step.
   * -1 when all steps are correct.  Undefined for MCQ and numeric.
   */
  wrong_step?: number
  /** Hint text to surface in the UI after a wrong answer */
  hint?: string
}

// ── Item checkers ─────────────────────────────────────────────────────────────

export function checkMcq(answer: McqAnswer, given: McqResponse): CheckResult {
  const correct = given.selected_index === answer.correct_index
  return { correct, hint: correct ? undefined : answer.hint }
}

export function checkNumeric(answer: NumericAnswer, given: NumericResponse): CheckResult {
  const correct = given.value === answer.value
  return { correct, hint: correct ? undefined : answer.hint }
}

export function checkStep(answer: StepAnswer, given: StepResponse): CheckResult {
  for (let i = 0; i < answer.steps.length; i++) {
    const expected = answer.steps[i].value
    const actual   = given.values[i]
    if (actual === undefined || actual !== expected) {
      // Fall back to the overall hint if the step has no per-step hint
      const hint = answer.steps[i].hint ?? answer.hint
      return { correct: false, wrong_step: i, hint }
    }
  }
  return { correct: true, wrong_step: -1 }
}

/**
 * Dispatch to the correct checker based on item type.
 * Do NOT call this on worked_example items — they are shown, not checked.
 */
export function checkAnswer(
  type: 'mcq' | 'numeric' | 'step',
  answer: AnswerSchema,
  given: GivenResponse,
): CheckResult {
  switch (type) {
    case 'mcq':     return checkMcq(answer as McqAnswer,       given as McqResponse)
    case 'numeric': return checkNumeric(answer as NumericAnswer, given as NumericResponse)
    case 'step':    return checkStep(answer as StepAnswer,      given as StepResponse)
  }
}

// ── Mastery & threshold logic ─────────────────────────────────────────────────

export interface AttemptRecord {
  item_id: string
  correct: boolean
}

/**
 * Compute mastery for a single concept from its attempt history.
 *
 * Rules (locked in DATA_MODEL.md):
 *  - Only `independent` items count toward the threshold.
 *  - For each independent item, only the **latest** attempt counts
 *    (attempts must be passed in chronological order; later entries win).
 *  - score = correct_independent_items / total_independent_items × 100.
 *  - mastered when score ≥ threshold.
 *
 * @param attempts        All recorded attempts for this child × concept (chronological).
 * @param independentIds  Item IDs whose role === 'independent' for this concept.
 * @param threshold       Mastery bar, 0–100 (default: 80).
 */
export function computeConceptMastery(
  attempts: AttemptRecord[],
  independentIds: string[],
  threshold = 80,
): { mastered: boolean; score: number } {
  if (independentIds.length === 0) return { mastered: false, score: 0 }

  const latestByItem = new Map<string, boolean>()
  for (const a of attempts) {
    if (independentIds.includes(a.item_id)) {
      latestByItem.set(a.item_id, a.correct)  // later entry overwrites
    }
  }

  if (latestByItem.size === 0) return { mastered: false, score: 0 }

  const correct = [...latestByItem.values()].filter(Boolean).length
  // Denominator is total independent items, not just attempted ones, so a
  // child who skipped an item does not get a free pass.
  const score = Math.round((correct / independentIds.length) * 100)
  return { mastered: score >= threshold, score }
}

/**
 * Compute the end-of-topic check-test result.
 * Uses the same latest-attempt-per-item logic as concept mastery.
 * Gates unlocking the next topic.
 *
 * @param attempts       All recorded attempts for this child × topic checktest items.
 * @param checktestIds   Item IDs whose role === 'checktest' for this topic.
 * @param threshold      Pass bar, 0–100 (default: 80).
 */
export function computeChecktestResult(
  attempts: AttemptRecord[],
  checktestIds: string[],
  threshold = 80,
): { passed: boolean; score: number } {
  if (checktestIds.length === 0) return { passed: false, score: 0 }

  const latestByItem = new Map<string, boolean>()
  for (const a of attempts) {
    if (checktestIds.includes(a.item_id)) {
      latestByItem.set(a.item_id, a.correct)
    }
  }

  if (latestByItem.size === 0) return { passed: false, score: 0 }

  const correct = [...latestByItem.values()].filter(Boolean).length
  const score   = Math.round((correct / checktestIds.length) * 100)
  return { passed: score >= threshold, score }
}

// ── Gap computation ───────────────────────────────────────────────────────────

/**
 * Baseline and current gap (from DATA_MODEL.md).
 *
 * gap = enrolled_grade − demonstrated_level_grade, clamped to ≥ 0.
 * Gap closure = baseline_gap − current_gap.
 */
export function computeGap(enrolledGrade: number, demonstratedGrade: number): number {
  return Math.max(0, enrolledGrade - demonstratedGrade)
}

/**
 * The demonstrated level grade is the grade_equivalent of the highest topic
 * for which the child has passed the end-of-topic check-test.
 *
 * Returns 0 if no topics have been passed yet — used as the "pre-baseline"
 * sentinel (a child who hasn't passed any check-test is treated as grade 0
 * so their gap equals their full enrolled grade).
 *
 * @param passedTopicIds  Topic IDs where the child passed the check-test.
 * @param topics          The full topic list with grade_equivalent.
 */
export function demonstratedLevelGrade(
  passedTopicIds: string[],
  topics: Array<{ id: string; grade_equivalent: number }>,
): number {
  let max = 0
  for (const t of topics) {
    if (passedTopicIds.includes(t.id) && t.grade_equivalent > max) {
      max = t.grade_equivalent
    }
  }
  return max
}
