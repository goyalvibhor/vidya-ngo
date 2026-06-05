/**
 * NumeracyLoop — main self-teaching loop for one numeracy topic.
 *
 * Flow per concept (instructional concepts only):
 *   1. worked_example  → child taps through the worked example
 *   2. guided          → child answers with hints; retries until correct
 *   3. independent     → child answers without hints; all recorded
 *   4. mastery_result  → threshold check; retry independent if not mastered
 *
 * After all instructional concepts pass mastery:
 *   5. checktest       → all check-test items (no hints)
 *   6. checktest_result → pass / fail
 *
 * Online-first: reads + writes go directly to Supabase.
 * The graceful-on-blip layer (session cache + answer queue + resume) is
 * added in the next task — do not add offline machinery here.
 */

import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  computeConceptMastery,
  computeChecktestResult,
} from '../../../lib/numeracyChecker'
import type { CheckResult, GivenResponse } from '../../../lib/numeracyChecker'
import { supabase } from '../../../lib/supabaseClient'
import type { NumeracyItem } from '../types'
import { groupConceptItems } from '../types'
import { useTopicContent } from '../hooks/useTopicContent'
import {
  clearFlushedAttempts,
  enqueueAttempt,
  flushQueue,
} from '../lib/answerQueue'
import {
  clearSessionPosition,
  getSessionPosition,
  saveSessionPosition,
} from '../lib/sessionCache'
import WorkedExample from './WorkedExample'
import PracticeItem from './PracticeItem'

// Locked thresholds (DATA_MODEL.md §"Mastery threshold & progression")
const MASTERY_THRESHOLD  = 80
const CHECKTEST_THRESHOLD = 80

interface AttemptRecord { item_id: string; correct: boolean }

type Phase =
  | 'loading'
  | 'error'
  | 'worked_example'
  | 'guided'
  | 'independent'
  | 'mastery_result'
  | 'checktest'
  | 'checktest_result'
  | 'topic_complete'

interface Props {
  topicId: string
  userId: string
  /** Grade the child is enrolled in (school class). Used for gap display. */
  enrolledGrade?: number
  /** Highest grade the child has demonstrated mastery of so far. */
  demonstratedGrade?: number
  /** Called when the topic check-test is passed.  Parent handles routing to next topic. */
  onTopicComplete?: () => void
}

export default function NumeracyLoop({ topicId, userId, enrolledGrade, demonstratedGrade, onTopicComplete }: Props) {
  const { t } = useTranslation()
  const { data, loading, error } = useTopicContent(topicId)

  // ── Loop state ─────────────────────────────────────────────────────────────
  const [phase, setPhase]           = useState<Phase>('loading')
  const [conceptIdx, setConceptIdx] = useState(0)
  const [itemIdx, setItemIdx]       = useState(0)

  // Attempt history for the current concept's independent items
  const [conceptAttempts, setConceptAttempts] = useState<AttemptRecord[]>([])
  // Attempt history for checktest items
  const [ctAttempts, setCtAttempts]           = useState<AttemptRecord[]>([])

  const [masteryResult, setMasteryResult]       = useState<{ mastered: boolean; score: number } | null>(null)
  const [checktestResult, setChecktestResult]   = useState<{ passed: boolean; score: number } | null>(null)

  // ── Derived data ───────────────────────────────────────────────────────────
  // Instructional concepts = concepts that have at least one non-checktest item
  const instructionalConcepts = (data?.concepts ?? []).filter(c =>
    (data?.itemsByConcept.get(c.id) ?? []).length > 0
  )
  const currentConcept    = instructionalConcepts[conceptIdx]
  const currentItems      = currentConcept
    ? groupConceptItems(data?.itemsByConcept.get(currentConcept.id) ?? [])
    : null
  const checktestItems    = data?.checktestItems ?? []
  const totalInstructional = instructionalConcepts.length
  const progressPct        = totalInstructional > 0
    ? Math.round((conceptIdx / totalInstructional) * 100)
    : 0

  // ── Boot: start loop (or resume) when content is ready ────────────────────
  const didRestoreRef = useRef(false)
  useEffect(() => {
    if (loading)  { setPhase('loading'); return }
    if (error)    { setPhase('error');   return }
    if (!data)    return

    // Flush any queued attempts from a previous session that didn't flush
    flushQueue(supabase).then(() => clearFlushedAttempts())

    // Try to resume where the child left off
    if (!didRestoreRef.current) {
      didRestoreRef.current = true
      const saved = getSessionPosition(topicId, userId)
      if (saved && saved.conceptIdx < (data.concepts.length)) {
        setConceptIdx(saved.conceptIdx)
        setItemIdx(saved.itemIdx)
        setConceptAttempts(saved.conceptAttempts)
        setCtAttempts(saved.ctAttempts)
        setPhase(saved.phase as Phase)
        return
      }
    }

    // Fresh start
    setPhase('worked_example')
    setConceptIdx(0)
    setItemIdx(0)
  }, [loading, error, data, topicId, userId])

  // ── Flush queue when the browser comes back online ─────────────────────────
  useEffect(() => {
    function onOnline() {
      flushQueue(supabase).then(() => clearFlushedAttempts())
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  // ── Persist position after every significant state change ─────────────────
  useEffect(() => {
    if (!data || phase === 'loading' || phase === 'error' || phase === 'topic_complete') return
    saveSessionPosition({
      topicId,
      userId,
      conceptIdx,
      phase,
      itemIdx,
      conceptAttempts,
      ctAttempts,
      savedAt: Date.now(),
    })
  }, [topicId, userId, phase, conceptIdx, itemIdx])
  // Note: conceptAttempts and ctAttempts are intentionally not in deps —
  // we save on phase/index changes (coarse granularity is fine for resume).

  // ── Auto-skip worked_example when there are none ───────────────────────────
  useEffect(() => {
    if (phase !== 'worked_example' || !currentItems) return
    if (currentItems.workedExamples.length === 0) {
      advanceFromWorkedExample()
    }
  }) // no deps — runs every render; guard prevents infinite loop via phase check

  // ── Write helpers ─────────────────────────────────────────────────────────
  // Attempts: enqueue locally first (UI never blocks), then flush to Supabase.
  // Mastery + checktest: direct upsert/insert (these are rare + idempotent by nature).

  async function writeAttempt(item: NumeracyItem, given: GivenResponse, correct: boolean) {
    // 1. Always write to local queue first — child's work is never lost
    enqueueAttempt({
      id:        crypto.randomUUID(),
      user_id:   userId,
      item_id:   item.id,
      given,
      correct,
      client_ts: Date.now(),
    })
    // 2. Attempt immediate flush; silent failure is fine — queue persists
    flushQueue(supabase).then(() => clearFlushedAttempts()).catch(() => undefined)
  }

  async function writeMastery(conceptId: string, mastered: boolean, score: number) {
    if (!supabase) return
    try {
      await supabase.from('numeracy_mastery').upsert(
        { user_id: userId, concept_id: conceptId, mastered, score,
          achieved_at: mastered ? new Date().toISOString() : null },
        { onConflict: 'user_id,concept_id' }
      )
    } catch { /* offline */ }
  }

  async function writeChecktestResult(passed: boolean, score: number) {
    if (!supabase) return
    try {
      await supabase.from('numeracy_checktest_results').insert({
        user_id: userId, topic_id: topicId, passed, score,
      })
      if (passed) {
        await supabase.from('numeracy_events').insert({
          user_id: userId, topic_id: topicId, event_type: 'topic_complete',
        })
      }
    } catch { /* offline */ }
  }

  // ── Phase transition helpers ───────────────────────────────────────────────

  function advanceFromWorkedExample() {
    if (!currentItems) return
    if (currentItems.guided.length > 0) {
      setPhase('guided'); setItemIdx(0)
    } else if (currentItems.independent.length > 0) {
      setPhase('independent'); setItemIdx(0)
    } else {
      advanceConceptOrChecktest()
    }
  }

  function advanceConceptOrChecktest() {
    const next = conceptIdx + 1
    if (next < instructionalConcepts.length) {
      setConceptIdx(next)
      setItemIdx(0)
      setConceptAttempts([])
      setMasteryResult(null)
      setPhase('worked_example')
    } else {
      // All instructional concepts done → check-test
      setPhase('checktest')
      setItemIdx(0)
    }
  }

  // ── Guided answer handler ──────────────────────────────────────────────────

  async function handleGuidedAnswer(item: NumeracyItem, given: GivenResponse, r: CheckResult) {
    // Record every attempt (mastery uses independent items only, but we store all)
    setConceptAttempts(prev => [...prev, { item_id: item.id, correct: r.correct }])
    await writeAttempt(item, given, r.correct)

    if (!r.correct) return   // PracticeItem shows hint + retry; we wait for the correct attempt

    const next = itemIdx + 1
    if (!currentItems) return

    if (next < currentItems.guided.length) {
      setItemIdx(next)
    } else if (currentItems.independent.length > 0) {
      setPhase('independent'); setItemIdx(0)
    } else {
      advanceConceptOrChecktest()
    }
  }

  // ── Independent answer handler ─────────────────────────────────────────────

  async function handleIndependentAnswer(item: NumeracyItem, given: GivenResponse, r: CheckResult) {
    const updated = [...conceptAttempts, { item_id: item.id, correct: r.correct }]
    setConceptAttempts(updated)
    await writeAttempt(item, given, r.correct)

    const next = itemIdx + 1
    if (!currentItems) return

    if (next < currentItems.independent.length) {
      setItemIdx(next)
      return
    }

    // End of independent set — evaluate mastery
    const independentIds = currentItems.independent.map(i => i.id)
    const mastery = computeConceptMastery(updated, independentIds, MASTERY_THRESHOLD)
    setMasteryResult(mastery)
    if (currentConcept) {
      await writeMastery(currentConcept.id, mastery.mastered, mastery.score)
    }
    setPhase('mastery_result')
  }

  // ── Mastery result CTA ────────────────────────────────────────────────────

  function handleMasteryNext() {
    if (!masteryResult) return
    if (masteryResult.mastered) {
      advanceConceptOrChecktest()
    } else {
      // Retry independent set (attempts are preserved; latest-attempt-wins is correct)
      setPhase('independent')
      setItemIdx(0)
    }
  }

  // ── Check-test answer handler ─────────────────────────────────────────────

  async function handleChecktestAnswer(item: NumeracyItem, given: GivenResponse, r: CheckResult) {
    const updated = [...ctAttempts, { item_id: item.id, correct: r.correct }]
    setCtAttempts(updated)
    await writeAttempt(item, given, r.correct)

    const next = itemIdx + 1
    if (next < checktestItems.length) {
      setItemIdx(next)
      return
    }

    // All check-test items answered
    const ctResult = computeChecktestResult(
      updated, checktestItems.map(i => i.id), CHECKTEST_THRESHOLD,
    )
    setChecktestResult(ctResult)
    await writeChecktestResult(ctResult.passed, ctResult.score)
    setPhase('checktest_result')
  }

  // ── Render helpers ─────────────────────────────────────────────────────────

  function renderPhase() {
    if (!data) return null

    // ── loading ───────────────────────────────────────────────────────────
    if (phase === 'loading') {
      return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <span className="text-primary/30 text-3xl animate-pulse">…</span>
        </div>
      )
    }

    // ── error / offline ───────────────────────────────────────────────────
    if (phase === 'error') {
      const isOffline = !supabase || error === 'offline'
      return (
        <div className="flex flex-col items-center gap-5 py-12 px-4 text-center">
          <span className="text-4xl">{isOffline ? '📵' : '⚠️'}</span>
          <p className="text-lg text-primary">
            {isOffline ? t('track2.loop.offline') : t('track2.loop.error')}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="min-h-touch bg-accent text-white rounded-xl px-8 py-3 font-strong"
          >
            {t('track2.loop.try_again')}
          </button>
        </div>
      )
    }

    // ── worked_example ────────────────────────────────────────────────────
    if (phase === 'worked_example' && currentItems && currentItems.workedExamples.length > 0) {
      const we = currentItems.workedExamples[0]
      return (
        <div className="flex flex-col gap-4">
          <div className="bg-accent/10 rounded-xl px-4 py-2 flex items-center gap-2">
            <span className="text-accent" aria-hidden="true">👀</span>
            <p className="text-sm font-strong text-accent">{t('track2.loop.worked_example')}</p>
          </div>
          <WorkedExample item={we} onDone={advanceFromWorkedExample} />
        </div>
      )
    }

    // ── guided ────────────────────────────────────────────────────────────
    if (phase === 'guided' && currentItems) {
      const item = currentItems.guided[itemIdx]
      if (!item) return null
      return (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-primary/50 font-strong uppercase tracking-wide">
            {t('track2.loop.guided')}
          </p>
          <PracticeItem
            key={item.id}
            item={item}
            isGuided
            onComplete={(given, r) => handleGuidedAnswer(item, given, r)}
          />
        </div>
      )
    }

    // ── independent ───────────────────────────────────────────────────────
    if (phase === 'independent' && currentItems) {
      const item = currentItems.independent[itemIdx]
      if (!item) return null
      const totalInd = currentItems.independent.length
      return (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-primary/50 font-strong uppercase tracking-wide">
              {t('track2.loop.independent')}
            </p>
            <p className="text-xs text-primary/40">{itemIdx + 1} / {totalInd}</p>
          </div>
          <PracticeItem
            key={item.id}
            item={item}
            isGuided={false}
            onComplete={(given, r) => handleIndependentAnswer(item, given, r)}
          />
        </div>
      )
    }

    // ── mastery result ────────────────────────────────────────────────────
    if (phase === 'mastery_result' && masteryResult) {
      return (
        <div className="flex flex-col items-center gap-6 py-10">
          <div className="w-24 h-24 rounded-full flex items-center justify-center bg-accent/10">
            <span className="text-5xl" aria-hidden="true">
              {masteryResult.mastered ? '🌟' : '💪'}
            </span>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-strong text-primary">
              {masteryResult.mastered
                ? t('track2.loop.mastered')
                : t('track2.loop.not_mastered')}
            </h3>
            <p className="text-primary/40 mt-1 text-sm">{masteryResult.score}%</p>
          </div>
          <button
            onClick={handleMasteryNext}
            className="min-h-touch w-full max-w-xs bg-accent text-white text-lg font-strong
              rounded-xl px-8 py-3 active:scale-95 transition-transform"
          >
            {t('track2.loop.next')}
          </button>
        </div>
      )
    }

    // ── checktest ─────────────────────────────────────────────────────────
    if (phase === 'checktest') {
      const item = checktestItems[itemIdx]
      if (!item) return null
      return (
        <div className="flex flex-col gap-4">
          <div className="bg-accent/10 rounded-xl px-4 py-2 flex justify-between items-center">
            <p className="text-sm font-strong text-accent">{t('track2.loop.checktest_heading')}</p>
            <p className="text-xs text-accent/70">{itemIdx + 1} / {checktestItems.length}</p>
          </div>
          <PracticeItem
            key={item.id}
            item={item}
            isGuided={false}
            onComplete={(given, r) => handleChecktestAnswer(item, given, r)}
          />
        </div>
      )
    }

    // ── checktest result ──────────────────────────────────────────────────
    if (phase === 'checktest_result' && checktestResult) {
      return (
        <div className="flex flex-col items-center gap-6 py-10">
          <div className="w-24 h-24 rounded-full flex items-center justify-center bg-accent/10">
            <span className="text-5xl" aria-hidden="true">
              {checktestResult.passed ? '🏆' : '💪'}
            </span>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-strong text-primary">
              {checktestResult.passed
                ? t('track2.loop.checktest_passed')
                : t('track2.loop.checktest_failed')}
            </h3>
            <p className="text-primary/40 mt-1 text-sm">{checktestResult.score}%</p>
          </div>

          {checktestResult.passed ? (
            <button
              onClick={() => {
                clearSessionPosition(topicId, userId)
                clearFlushedAttempts()
                onTopicComplete?.()
                setPhase('topic_complete')
              }}
              className="min-h-touch w-full max-w-xs bg-accent text-white text-lg font-strong
                rounded-xl px-8 py-3 active:scale-95 transition-transform"
            >
              {t('track2.loop.next_topic')}
            </button>
          ) : (
            <button
              onClick={() => {
                setCtAttempts([])
                setChecktestResult(null)
                setPhase('checktest')
                setItemIdx(0)
              }}
              className="min-h-touch w-full max-w-xs border-2 border-accent text-accent text-lg font-strong
                rounded-xl px-8 py-3 active:scale-95 transition-transform"
            >
              {t('track2.loop.retry_checktest')}
            </button>
          )}
        </div>
      )
    }

    // ── topic complete ────────────────────────────────────────────────────
    if (phase === 'topic_complete') {
      return (
        <div className="flex flex-col items-center gap-6 py-10 text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center bg-accent/10">
            <span className="text-5xl" aria-hidden="true">🎉</span>
          </div>
          <h2 className="text-2xl font-strong text-primary">{t('track2.loop.topic_complete')}</h2>
          <p className="text-primary/60">
            {t('track2.loop.gap_closed', { grade: data.topic.grade_equivalent })}
          </p>
        </div>
      )
    }

    return null
  }

  // ── Early returns for non-data states ─────────────────────────────────────

  if (phase === 'loading' && !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <span className="text-primary/30 text-3xl animate-pulse">…</span>
      </div>
    )
  }

  if (phase === 'error' && !data) {
    const isOffline = !supabase || error === 'offline'
    return (
      <div className="flex flex-col items-center gap-5 py-12 px-4 text-center">
        <span className="text-4xl">{isOffline ? '📵' : '⚠️'}</span>
        <p className="text-lg text-primary">
          {isOffline ? t('track2.loop.offline') : t('track2.loop.error')}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="min-h-touch bg-accent text-white rounded-xl px-8 py-3 font-strong"
        >
          {t('track2.loop.try_again')}
        </button>
      </div>
    )
  }

  if (!data) return null

  // ── Main render ────────────────────────────────────────────────────────────

  const showHeader = phase !== 'topic_complete' && phase !== 'checktest_result'

  return (
    <div className="flex flex-col gap-4">
      {showHeader && (
        <>
          {/* Topic header */}
          <div className="bg-primary/5 rounded-xl p-3 flex justify-between items-center">
            <p className="font-strong text-primary">{data.topic.name}</p>
            {totalInstructional > 0 && (
              <p className="text-xs text-primary/50">
                {t('track2.loop.concept_of', {
                  current: Math.min(conceptIdx + 1, totalInstructional),
                  total: totalInstructional,
                })}
              </p>
            )}
          </div>

          {/* Progress bar */}
          <div
            className="w-full h-2 bg-primary/10 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${progressPct}% complete`}
          >
            <div
              className="h-full bg-accent rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Gap progress pill */}
          {enrolledGrade !== undefined && demonstratedGrade !== undefined && (
            <p className="text-xs text-primary/50 px-1">
              {t('track2.loop.gap_progress', {
                demonstrated: demonstratedGrade > 0 ? demonstratedGrade : 1,
                enrolled: enrolledGrade,
              })}
            </p>
          )}

          {/* Concept name */}
          {currentConcept && phase !== 'checktest' && (
            <p className="text-sm text-primary/50 px-1">{currentConcept.name}</p>
          )}
        </>
      )}

      {renderPhase()}
    </div>
  )
}
