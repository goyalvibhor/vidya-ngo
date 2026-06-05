/**
 * EntryPlacement — volunteer-run onboarding assessment.
 *
 * Flow:
 *   1. grade_select    — volunteer picks the child's enrolled class (1–5)
 *   2. consent_check   — UI reminder that guardian consent must be confirmed
 *   3. testing         — auto-checked questions, 2 per topic in rank order;
 *                        stops when 2 consecutive topics fail
 *   4. result          — demonstrates level + gap display + Save button
 *   5. saved           — confirmation; parent can navigate to the learning loop
 *
 * Online-only: placement runs at in-person onboarding where the volunteer
 * has connectivity.  No offline queue is needed for this rare event.
 */

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CheckResult, GivenResponse } from '../../../lib/numeracyChecker'
import { checkAnswer } from '../../../lib/numeracyChecker'
import { supabase } from '../../../lib/supabaseClient'
import {
  PLACEMENT_ITEMS_PER_TOPIC,
  computeDemonstratedLevel,
  isTopicPassed,
  placementGap,
  shouldStopEarly,
} from '../lib/placement'
import type { TopicResult } from '../lib/placement'
import { usePlacementContent } from '../hooks/usePlacementContent'
import type { PlacementQuestion } from '../hooks/usePlacementContent'
import type { NumeracyItem } from '../types'
import AudioButton from './AudioButton'
import GapDisplay from './GapDisplay'
import McqInput from './McqInput'
import NumericInput from './NumericInput'
import StepInput from './StepInput'
import type { McqAnswer, NumericAnswer, StepAnswer } from '../../../lib/numeracyChecker'

// ── Types ─────────────────────────────────────────────────────────────────────

type Phase =
  | 'grade_select'
  | 'consent_check'
  | 'loading'
  | 'no_items'        // no placement items authored yet — volunteer rates manually
  | 'testing'
  | 'result'
  | 'saving'
  | 'saved'
  | 'error'

interface Props {
  userId: string
  childName: string
  /** 'baseline' = first-time placement; 'reassessment' = periodic re-check */
  kind?: 'baseline' | 'reassessment'
  /** Called when placement + profile are saved; parent navigates to the loop */
  onComplete: (enrolledGrade: number, demonstratedTopicId: string) => void
  /** For reassessment: optional callback when the volunteer cancels */
  onCancel?: () => void
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function EntryPlacement({ userId, childName, kind = 'baseline', onComplete, onCancel }: Props) {
  const { t } = useTranslation()
  const { questions, fallbackTopicId, fallbackGrade, loading, error: contentError } =
    usePlacementContent()

  const [phase, setPhase]             = useState<Phase>('grade_select')
  const [enrolledGrade, setEnrolledGrade] = useState<number | null>(null)
  const [questionIdx, setQuestionIdx] = useState(0)
  const [topicResults, setTopicResults] = useState<TopicResult[]>([])
  const [currentTopicCorrect, setCurrentTopicCorrect] = useState(0)
  const [currentTopicCount, setCurrentTopicCount]     = useState(0)
  const [saveError, setSaveError]     = useState<string | null>(null)

  // The demonstrated level is computed after testing completes
  const [demonstratedTopicId, setDemonstratedTopicId] = useState<string | null>(null)
  const [demonstratedGrade, setDemonstratedGrade]     = useState<number>(1)

  // ── Helpers ─────────────────────────────────────────────────────────────────

  function currentQuestion(): PlacementQuestion | null {
    return questions[questionIdx] ?? null
  }

  function finishTesting(finalResults: TopicResult[]) {
    const level = computeDemonstratedLevel(
      finalResults,
      fallbackTopicId ?? '',
      fallbackGrade,
    )
    setDemonstratedTopicId(level.topicId)
    setDemonstratedGrade(level.gradeEquivalent)
    setPhase('result')
  }

  // ── Answer handler ───────────────────────────────────────────────────────────

  function handleAnswer(item: NumeracyItem, given: GivenResponse, result: CheckResult) {
    const q = currentQuestion()
    if (!q) return

    const newCount   = currentTopicCount + 1
    const newCorrect = currentTopicCorrect + (result.correct ? 1 : 0)
    setCurrentTopicCount(newCount)
    setCurrentTopicCorrect(newCorrect)

    const nextIdx = questionIdx + 1
    const nextQ   = questions[nextIdx]

    // Topic boundary: either no more questions, or the next question is for a different topic
    const topicDone = nextIdx >= questions.length || nextQ.topic.id !== q.topic.id

    if (topicDone) {
      // Evaluate the topic just finished
      const passed = isTopicPassed(newCorrect, newCount)
      const newResult: TopicResult = {
        topicId:         q.topic.id,
        topicRank:       q.topic.rank,
        gradeEquivalent: q.topic.grade_equivalent,
        passed,
      }
      const updatedResults = [...topicResults, newResult]
      setTopicResults(updatedResults)
      setCurrentTopicCorrect(0)
      setCurrentTopicCount(0)

      if (nextIdx >= questions.length || shouldStopEarly(updatedResults)) {
        finishTesting(updatedResults)
        return
      }
    }

    setQuestionIdx(nextIdx)
  }

  // ── Save to Supabase ──────────────────────────────────────────────────────────

  async function saveResults() {
    if (!supabase || enrolledGrade === null || !demonstratedTopicId) return
    setPhase('saving')
    setSaveError(null)

    try {
      // 1. Write / update numeracy_learner_profile (enrolled grade)
      const { error: profileErr } = await supabase
        .from('numeracy_learner_profile')
        .upsert(
          { user_id: userId, enrolled_grade: enrolledGrade },
          { onConflict: 'user_id' },
        )
      if (profileErr) throw profileErr

      // 2. Write baseline placement
      const { error: placementErr } = await supabase
        .from('numeracy_placements')
        .insert({
          user_id:   userId,
          topic_id:  demonstratedTopicId,
          kind,
          taken_at:  new Date().toISOString().split('T')[0],
          client_ts: Date.now(),
        })
      if (placementErr) throw placementErr

      setPhase('saved')
      onComplete(enrolledGrade, demonstratedTopicId)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err))
      setPhase('result')  // go back to result so they can retry
    }
  }

  // ── Rendering ────────────────────────────────────────────────────────────────

  // ── 1. Grade selection ────────────────────────────────────────────────────
  if (phase === 'grade_select') {
    return (
      <div className="flex flex-col gap-6">
        {onCancel && (
          <button className="text-sm text-accent underline self-start min-h-touch px-1" onClick={onCancel}>
            ← {t('track2.placement.back')}
          </button>
        )}
        <h2 className="text-xl font-strong text-primary">
          {kind === 'reassessment'
            ? t('track2.placement.reassessment_heading', { name: childName })
            : t('track2.placement.grade_select_heading')}
        </h2>
        <p className="text-primary/60 text-sm">
          {t('track2.placement.grade_select_sub', { name: childName })}
        </p>
        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4, 5].map(g => (
            <button
              key={g}
              type="button"
              onClick={() => { setEnrolledGrade(g); setPhase('consent_check') }}
              className="min-h-touch w-full text-left px-5 py-4 rounded-xl border-2
                border-primary/20 bg-white text-lg text-primary
                active:border-accent active:bg-accent/5 transition-colors"
            >
              {t('track2.placement.grade_n', { grade: g })}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ── 2. Consent check ──────────────────────────────────────────────────────
  if (phase === 'consent_check') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-primary/5 rounded-xl p-4">
          <p className="text-base font-strong text-primary">
            {t('track2.placement.consent_reminder_heading')}
          </p>
          <p className="text-sm text-primary/60 mt-2">
            {t('track2.placement.consent_reminder_body', { name: childName })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (loading) { setPhase('loading'); return }
            if (contentError) { setPhase('error'); return }
            if (questions.length === 0) { setPhase('no_items'); return }
            setPhase('testing')
          }}
          className="min-h-touch w-full bg-accent text-white text-lg font-strong
            rounded-xl px-8 py-3 active:scale-95 transition-transform"
        >
          {t('track2.placement.consent_confirmed')}
        </button>
        <button
          type="button"
          onClick={() => setPhase('grade_select')}
          className="text-sm text-primary/50 underline"
        >
          {t('track2.placement.back')}
        </button>
      </div>
    )
  }

  // ── 3a. Loading placement items ────────────────────────────────────────────
  if (phase === 'loading' || (phase === 'testing' && loading)) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <span className="text-primary/30 text-3xl animate-pulse">…</span>
      </div>
    )
  }

  // ── 3b. Error ─────────────────────────────────────────────────────────────
  if (phase === 'error' || contentError) {
    return (
      <div className="flex flex-col items-center gap-5 py-12 text-center">
        <span className="text-4xl">⚠️</span>
        <p className="text-primary">{t('track2.placement.error')}</p>
        <button
          onClick={() => window.location.reload()}
          className="min-h-touch bg-accent text-white rounded-xl px-8 py-3 font-strong"
        >
          {t('track2.placement.try_again')}
        </button>
      </div>
    )
  }

  // ── 3c. No items authored yet — let volunteer rate level manually ──────────
  if (phase === 'no_items') {
    return (
      <div className="flex flex-col gap-4">
        <div className="bg-primary/5 rounded-xl p-4">
          <p className="text-sm text-primary/60">
            {t('track2.placement.no_items_fallback')}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5].map(g => (
            <button
              key={g}
              type="button"
              onClick={async () => {
                // Find the highest topic at or below this grade to use as the placement
                setDemonstratedGrade(g)
                setDemonstratedTopicId(fallbackTopicId ?? '')
                setPhase('result')
              }}
              className="min-h-touch w-full text-left px-5 py-4 rounded-xl border-2
                border-primary/20 bg-white text-lg text-primary
                active:border-accent active:bg-accent/5 transition-colors"
            >
              {t('track2.placement.grade_n', { grade: g })}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ── 4. Testing ────────────────────────────────────────────────────────────
  if (phase === 'testing') {
    const q = currentQuestion()
    if (!q) {
      finishTesting(topicResults)
      return null
    }

    // Progress: how many topics has the child been tested on?
    const testedTopicIds = new Set(topicResults.map(r => r.topicId))
    const totalTopics    = new Set(questions.map(qq => qq.topic.id)).size
    const progressPct    = totalTopics > 0
      ? Math.round((testedTopicIds.size / totalTopics) * 100)
      : 0

    return (
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="bg-primary/5 rounded-xl p-3 flex justify-between items-center">
          <p className="text-sm font-strong text-primary/60">
            {t('track2.placement.testing_heading', { name: childName })}
          </p>
          <p className="text-xs text-primary/40">
            {t('track2.placement.grade_level_label', {
              grade: q.topic.grade_equivalent,
            })}
          </p>
        </div>

        {/* Progress bar */}
        <div
          className="w-full h-2 bg-primary/10 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Topic label (for volunteer context) */}
        <p className="text-xs text-primary/50">{q.topic.name}</p>

        {/* Question */}
        <PlacementQuestion
          key={q.item.id}
          item={q.item}
          onAnswer={(given, result) => handleAnswer(q.item, given, result)}
        />
      </div>
    )
  }

  // ── 5. Result ──────────────────────────────────────────────────────────────
  if (phase === 'result' && enrolledGrade !== null) {
    const gap = placementGap(enrolledGrade, demonstratedGrade)
    return (
      <div className="flex flex-col gap-6">
        <h3 className="text-xl font-strong text-primary text-center">
          {t('track2.placement.result_heading')}
        </h3>

        <GapDisplay
          enrolledGrade={enrolledGrade}
          demonstratedGrade={demonstratedGrade}
          childName={childName}
        />

        {saveError && (
          <p className="text-sm text-red-600 text-center">{saveError}</p>
        )}

        <button
          type="button"
          onClick={saveResults}
          className="min-h-touch w-full bg-accent text-white text-lg font-strong
            rounded-xl px-8 py-3 active:scale-95 transition-transform"
        >
          {t('track2.placement.save_btn', { name: childName })}
        </button>
      </div>
    )
  }

  // ── 6. Saving ─────────────────────────────────────────────────────────────
  if (phase === 'saving') {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-primary/50">{t('track2.placement.saving')}</p>
      </div>
    )
  }

  // ── 7. Saved ──────────────────────────────────────────────────────────────
  if (phase === 'saved') {
    return (
      <div className="flex flex-col items-center gap-6 py-10 text-center">
        <span className="text-5xl" aria-hidden="true">✅</span>
        <h3 className="text-xl font-strong text-primary">
          {t('track2.placement.saved_heading', { name: childName })}
        </h3>
        <p className="text-primary/60 text-sm">
          {t('track2.placement.saved_body')}
        </p>
      </div>
    )
  }

  return null
}

// ── PlacementQuestion sub-component ──────────────────────────────────────────
// Simplified practice item for placement: no hints, auto-advances on any answer.

interface PlacementQuestionProps {
  item: NumeracyItem
  onAnswer: (given: GivenResponse, result: CheckResult) => void
}

function PlacementQuestion({ item, onAnswer }: PlacementQuestionProps) {
  const { t } = useTranslation()
  const [mcqSelected, setMcqSelected] = useState<number | null>(null)
  const [numericValue, setNumericValue] = useState('')
  const [answered, setAnswered] = useState(false)
  const [result, setResult] = useState<CheckResult | null>(null)

  function submitMcq(index: number) {
    if (answered) return
    const given: GivenResponse = { selected_index: index }
    const r = checkAnswer(item.type, item.answer, given)
    setMcqSelected(index)
    setResult(r)
    setAnswered(true)
    setTimeout(() => onAnswer(given, r), 900)
  }

  function submitNumeric() {
    if (answered) return
    const num = parseInt(numericValue, 10)
    if (isNaN(num)) return
    const given: GivenResponse = { value: num }
    const r = checkAnswer(item.type, item.answer, given)
    setResult(r)
    setAnswered(true)
    setTimeout(() => onAnswer(given, r), 900)
  }

  function handleStepComplete(values: number[], allCorrect: boolean) {
    if (answered) return
    const given: GivenResponse = { values }
    const r: CheckResult = { correct: allCorrect, wrong_step: allCorrect ? -1 : 0 }
    setResult(r)
    setAnswered(true)
    onAnswer(given, r)
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Prompt */}
      <div className="flex items-start gap-3">
        <AudioButton audioUrl={item.audio_url} label={item.prompt} className="shrink-0 mt-1" />
        <p className="text-2xl font-strong text-primary leading-snug">{item.prompt}</p>
      </div>

      {/* Brief result indicator */}
      {result !== null && (
        <p className={`text-center text-lg font-strong ${result.correct ? 'text-accent' : 'text-primary/50'}`}>
          {result.correct ? '✓' : t('track2.placement.try_next')}
        </p>
      )}

      {/* Input */}
      {!answered && item.type === 'mcq' && (
        <McqInput
          options={(item.answer as McqAnswer).options}
          selected={mcqSelected}
          onSelect={submitMcq}
        />
      )}

      {!answered && item.type === 'numeric' && (
        <NumericInput
          value={numericValue}
          onChange={setNumericValue}
          onSubmit={submitNumeric}
          submitLabel={t('track2.placement.check')}
        />
      )}

      {!answered && item.type === 'step' && (
        <StepInput
          answer={item.answer as StepAnswer}
          showHints={false}
          onComplete={handleStepComplete}
          submitLabel={t('track2.placement.check')}
        />
      )}
    </div>
  )
}
