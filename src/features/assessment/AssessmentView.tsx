import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { computeLevelMovement, computePlacementLevel } from '../../lib/placement'
import { db, type ChildProfile } from '../../lib/db'
import { pushSync } from '../../lib/sync'
import { useSpeech } from '../learner/hooks/useSpeech'
import {
  BEGINNER_LEVEL_ID,
  LETTER_LEVEL_ID,
  PARAGRAPH_LEVEL_ID,
  STORY_LEVEL_ID,
  WORD_LEVEL_ID,
} from '../../lib/seed'

type AssessmentKind = 'baseline' | 'endline' | 'periodic'

interface AssessmentItem {
  level_id: string
  rank: number
  level_key: string
  display: string
  audioText: string
}

// One representative reading item per level, ascending difficulty.
const ASSESSMENT_ITEMS: AssessmentItem[] = [
  { level_id: BEGINNER_LEVEL_ID, rank: 1, level_key: 'beginner', display: 'आ', audioText: 'आ — यह आवाज़ पहचानो' },
  { level_id: LETTER_LEVEL_ID, rank: 2, level_key: 'letter', display: 'क', audioText: 'क — यह अक्षर पढ़ो' },
  { level_id: WORD_LEVEL_ID, rank: 3, level_key: 'word', display: 'घर', audioText: 'घर' },
  { level_id: PARAGRAPH_LEVEL_ID, rank: 4, level_key: 'paragraph', display: 'रीना स्कूल गई। उसने किताब खोली।', audioText: 'रीना स्कूल गई। उसने किताब खोली।' },
  { level_id: STORY_LEVEL_ID, rank: 5, level_key: 'story', display: 'गांव में एक पुराना नीम का पेड़ था। गर्मी में बच्चे उसकी छाया में बैठते थे।', audioText: 'गांव में एक पुराना नीम का पेड़ था।' },
]

type Phase =
  | { name: 'pick_child' }
  | { name: 'pick_kind'; childId: string; childName: string }
  | { name: 'assessing'; childId: string; childName: string; kind: AssessmentKind; levelIndex: number; passedCount: number }
  | { name: 'complete'; childId: string; childName: string; kind: AssessmentKind; passedCount: number }
  | { name: 'saved'; childName: string; placedLevelKey: string; movement: number | null }

export default function AssessmentView() {
  const { t } = useTranslation()
  const { speak } = useSpeech()
  const [phase, setPhase] = useState<Phase>({ name: 'pick_child' })
  const [children, setChildren] = useState<ChildProfile[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    db.child_profiles.toArray().then(setChildren)
  }, [])

  // Auto-reset after save
  useEffect(() => {
    if (phase.name !== 'saved') return
    const id = setTimeout(() => setPhase({ name: 'pick_child' }), 3000)
    return () => clearTimeout(id)
  }, [phase.name])

  const handleYes = () => {
    if (phase.name !== 'assessing') return
    const nextIndex = phase.levelIndex + 1
    if (nextIndex >= ASSESSMENT_ITEMS.length) {
      setPhase({ name: 'complete', childId: phase.childId, childName: phase.childName, kind: phase.kind, passedCount: phase.passedCount + 1 })
    } else {
      setPhase({ ...phase, levelIndex: nextIndex, passedCount: phase.passedCount + 1 })
    }
  }

  const handleNo = () => {
    if (phase.name !== 'assessing') return
    setPhase({ name: 'complete', childId: phase.childId, childName: phase.childName, kind: phase.kind, passedCount: phase.passedCount })
  }

  const handleSave = async () => {
    if (phase.name !== 'complete') return
    setSaving(true)
    try {
      const placedIndex = Math.max(0, phase.passedCount - 1)
      const placedItem = ASSESSMENT_ITEMS[placedIndex]

      // Build results array for placement logic
      const results = ASSESSMENT_ITEMS.map((item, i) => ({
        level_id: item.level_id,
        rank: item.rank,
        passed: i < phase.passedCount,
      }))
      const placedLevelId = computePlacementLevel(results, BEGINNER_LEVEL_ID)

      const now = Date.now()
      const today = new Date().toISOString().slice(0, 10)

      // Write assessment record
      const assessmentId = crypto.randomUUID()
      await db.assessments.put({
        id: assessmentId,
        child_id: phase.childId,
        level_id: placedLevelId,
        kind: phase.kind,
        taken_at: today,
        client_ts: now,
        synced_at: null,
      })
      await db.sync_queue.put({ id: `assessments:${assessmentId}`, table: 'assessments', row_id: assessmentId, client_ts: now })

      // Write enrollment record — LessonLoop reads this to resolve the child's level
      const enrollmentId = crypto.randomUUID()
      await db.enrollments.put({
        id: enrollmentId,
        child_id: phase.childId,
        level_id: placedLevelId,
        enrolled_at: today,
        client_ts: now + 1,
        synced_at: null,
      })
      await db.sync_queue.put({ id: `enrollments:${enrollmentId}`, table: 'enrollments', row_id: enrollmentId, client_ts: now + 1 })

      // Update child_profiles.current_level_id locally so LessonLoop re-resolves immediately
      await db.child_profiles.update(phase.childId, { current_level_id: placedLevelId })

      // Compute level movement for endline assessments
      let movement: number | null = null
      if (phase.kind === 'endline') {
        const baselines = await db.assessments
          .where('child_id').equals(phase.childId)
          .filter(a => a.kind === 'baseline')
          .sortBy('client_ts')
        const baseline = baselines[0]
        if (baseline) {
          const [baselineLevel, endlineLevel] = await Promise.all([
            db.levels.get(baseline.level_id),
            db.levels.get(placedLevelId),
          ])
          if (baselineLevel && endlineLevel) {
            movement = computeLevelMovement(baselineLevel.rank, endlineLevel.rank)
          }
        }
      }

      pushSync()
      setPhase({ name: 'saved', childName: phase.childName, placedLevelKey: placedItem.level_key, movement })
    } finally {
      setSaving(false)
    }
  }

  if (phase.name === 'pick_child') {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-strong text-primary">{t('assessment.heading')}</h2>
        <p className="text-sm text-primary/60">{t('assessment.pick_child')}</p>
        {children.length === 0 && (
          <p className="text-primary/40 text-sm py-8 text-center">{t('assessment.no_children')}</p>
        )}
        {children.map(child => (
          <button
            key={child.id}
            className="min-h-touch w-full text-left px-4 py-3 bg-primary/5 rounded-xl text-primary font-strong active:scale-95 transition-transform"
            onClick={() => setPhase({ name: 'pick_kind', childId: child.id, childName: child.name })}
          >
            {child.name}
          </button>
        ))}
      </div>
    )
  }

  if (phase.name === 'pick_kind') {
    return (
      <div className="flex flex-col gap-4">
        <button className="text-sm text-accent underline self-start min-h-touch px-1" onClick={() => setPhase({ name: 'pick_child' })}>
          {t('assessment.back')}
        </button>
        <h2 className="text-xl font-strong text-primary">{phase.childName}</h2>
        <p className="text-sm text-primary/60">{t('assessment.pick_kind')}</p>
        {(['baseline', 'endline', 'periodic'] as const).map(kind => (
          <button
            key={kind}
            className="min-h-touch w-full px-4 py-3 bg-primary/5 rounded-xl text-primary font-strong active:scale-95 transition-transform"
            onClick={() => setPhase({ name: 'assessing', childId: phase.childId, childName: phase.childName, kind, levelIndex: 0, passedCount: 0 })}
          >
            {t(`assessment.kind_${kind}`)}
          </button>
        ))}
      </div>
    )
  }

  if (phase.name === 'assessing') {
    const item = ASSESSMENT_ITEMS[phase.levelIndex]
    const isLongText = item.display.length > 20
    return (
      <div className="flex flex-col gap-5">
        <div className="flex justify-between items-center">
          <button className="text-sm text-accent underline min-h-touch px-1" onClick={() => setPhase({ name: 'pick_child' })}>
            {t('assessment.back')}
          </button>
          <p className="text-sm text-primary/40">
            {t('assessment.step_of', { step: phase.levelIndex + 1, total: ASSESSMENT_ITEMS.length })}
          </p>
        </div>
        <p className="text-sm text-primary/60 text-center">{phase.childName}</p>
        <p className="text-base text-primary font-strong text-center">{t('assessment.level_item_instruction')}</p>
        <button
          className="min-h-56 w-full bg-accent/10 border-4 border-accent rounded-3xl flex flex-col items-center justify-center gap-3 p-5 active:scale-95 transition-transform"
          onClick={() => speak(item.audioText)}
          aria-label={t('learner.lesson_loop.tap_to_hear')}
        >
          <span className={`${isLongText ? 'text-2xl leading-relaxed' : 'text-7xl leading-none'} font-strong text-primary text-center`}>
            {item.display}
          </span>
          <span className="text-xs text-primary/40">{t('learner.lesson_loop.tap_to_hear')}</span>
        </button>
        <p className="text-center text-sm text-primary/50">
          {t(`levels.${item.level_key}`)} {t('assessment.level_label')}
        </p>
        <div className="flex gap-3">
          <button
            className="flex-1 min-h-touch border-2 border-primary/30 text-primary rounded-xl font-strong text-base active:scale-95 transition-transform"
            onClick={handleNo}
          >
            {t('assessment.no_stop')}
          </button>
          <button
            className="flex-1 min-h-touch bg-accent text-white rounded-xl font-strong text-base active:scale-95 transition-transform"
            onClick={handleYes}
          >
            {t('assessment.yes_can_read')}
          </button>
        </div>
      </div>
    )
  }

  if (phase.name === 'complete') {
    const placedIndex = Math.max(0, phase.passedCount - 1)
    const placedItem = ASSESSMENT_ITEMS[placedIndex]
    return (
      <div className="flex flex-col items-center gap-6 p-4">
        <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center">
          <span className="text-3xl text-accent font-strong">✓</span>
        </div>
        <h2 className="text-xl font-strong text-primary text-center">{t('assessment.result_heading')}</h2>
        <p className="text-base text-primary/70 text-center">{phase.childName}</p>
        <p className="text-2xl font-strong text-accent text-center">
          {t('assessment.placed_at', { level: t(`levels.${placedItem.level_key}`) })}
        </p>
        <button
          className="min-h-touch w-full bg-accent text-white text-xl font-strong rounded-xl px-8 py-4 disabled:opacity-40 active:scale-95 transition-transform"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? '...' : t('assessment.save_btn')}
        </button>
        <button
          className="text-sm text-primary/40 underline min-h-touch px-2"
          onClick={() => setPhase({ name: 'pick_child' })}
        >
          {t('assessment.back')}
        </button>
      </div>
    )
  }

  if (phase.name === 'saved') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 p-4">
        <span className="text-5xl text-accent font-strong">✓</span>
        <h2 className="text-xl font-strong text-primary text-center">{t('assessment.saved')}</h2>
        <p className="text-lg text-primary/70 text-center">
          {phase.childName} — {t(`levels.${phase.placedLevelKey}`)}
        </p>
        {phase.movement !== null && (
          <p className="text-base text-primary/60 text-center">
            {phase.movement > 0
              ? t('assessment.movement_up', { delta: phase.movement })
              : phase.movement < 0
              ? t('assessment.movement_down', { delta: Math.abs(phase.movement) })
              : t('assessment.movement_same')}
          </p>
        )}
      </div>
    )
  }

  return null
}
