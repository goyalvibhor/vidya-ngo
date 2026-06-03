/**
 * Track 2 — Gap-Closing Numeracy: domain types.
 * These mirror the Supabase table shapes for the numeracy tables.
 * Keep in sync with the migration (20260602000000_track2_numeracy.sql)
 * and the answer JSONB contracts in numeracyChecker.ts.
 */

import type { McqAnswer, NumericAnswer, StepAnswer } from '../../lib/numeracyChecker'

export type ItemType = 'mcq' | 'numeric' | 'step'
export type ItemRole = 'worked_example' | 'guided' | 'independent' | 'checktest'

export interface NumeracyTopic {
  id: string
  name: string
  rank: number
  grade_equivalent: number
  outcome_ref: string | null
}

export interface NumeracyConcept {
  id: string
  topic_id: string
  name: string
  rank: number
}

export interface NumeracyItem {
  id: string
  concept_id: string
  type: ItemType
  role: ItemRole
  prompt: string
  answer: McqAnswer | NumericAnswer | StepAnswer
  language: string
  audio_url: string | null
}

/** Organised content returned by useTopicContent */
export interface TopicContent {
  topic: NumeracyTopic
  /** All concepts sorted by rank */
  concepts: NumeracyConcept[]
  /** concept_id → items for that concept (worked_example, guided, independent) */
  itemsByConcept: Map<string, NumeracyItem[]>
  /** Items with role === 'checktest' (belong to the check-test concept) */
  checktestItems: NumeracyItem[]
}

/** Items for a single instructional concept, split by role */
export interface ConceptItems {
  workedExamples: NumeracyItem[]
  guided: NumeracyItem[]
  independent: NumeracyItem[]
}

export function groupConceptItems(items: NumeracyItem[]): ConceptItems {
  return {
    workedExamples: items.filter(i => i.role === 'worked_example'),
    guided:         items.filter(i => i.role === 'guided'),
    independent:    items.filter(i => i.role === 'independent'),
  }
}
