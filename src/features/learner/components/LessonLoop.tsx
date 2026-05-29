import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MASTERY_THRESHOLD, pickNextLesson } from '../../../lib/adaptivity'
import { db, type ChildProfile } from '../../../lib/db'
import { pushSync } from '../../../lib/sync'
import { getCachedReadingBundle, onBundleChange, setLessonBundleActive } from '../content/bundleManager'
import { DEFAULT_READING_LEVEL_ID, type LessonContent, type ReadingBundle } from '../content/reading-bundles'
import LessonCard from './LessonCard'
import { useSpeech } from '../hooks/useSpeech'

interface Props {
  child: ChildProfile
  onSwitchChild: () => void
}

type LoopState = 'loading' | 'lesson' | 'level_complete'

export default function LessonLoop({ child, onSwitchChild }: Props) {
  const { t } = useTranslation()
  const { speak } = useSpeech()
  const [state, setState] = useState<LoopState>('loading')
  const [lessonIndex, setLessonIndex] = useState(0)
  const [bundle, setBundle] = useState<ReadingBundle | null>(null)
  const [masteredCount, setMasteredCount] = useState(0)
  const [totalLessons, setTotalLessons] = useState(0)
  const [showCompletionButtons, setShowCompletionButtons] = useState(false)
  // Ref to avoid re-running resolve when only transient state changes
  const resolveRef = useRef<(() => void) | null>(null)

  const lessons: LessonContent[] = bundle?.lessons ?? []

  async function resolveNextLesson(cancelled: { current: boolean }) {
    // Resolve level from the most recent enrollment (Session 8 will write here on assessment).
    // Falls back to child.current_level_id so old profiles without enrollments still work.
    const enrollments = await db.enrollments
      .where('child_id').equals(child.id)
      .sortBy('client_ts')
    const resolvedLevelId =
      enrollments[enrollments.length - 1]?.level_id ?? child.current_level_id ?? DEFAULT_READING_LEVEL_ID

    const currentBundle = await getCachedReadingBundle(resolvedLevelId)
    if (cancelled.current) return

    setBundle(currentBundle)

    const lessonIds = currentBundle.lessons.map(l => l.lesson_id)
    const progress = await db.progress
      .where('child_id').equals(child.id)
      .filter(p => lessonIds.includes(p.lesson_id))
      .toArray()

    if (cancelled.current) return

    const mastered = progress.filter(p => (p.score ?? 0) >= MASTERY_THRESHOLD).length
    setMasteredCount(mastered)
    setTotalLessons(lessonIds.length)

    const nextIndex = pickNextLesson(lessonIds, progress)
    if (nextIndex === -1) {
      setState('level_complete')
    } else {
      setLessonIndex(nextIndex)
      setState('lesson')
    }
  }

  useEffect(() => {
    const cancelled = { current: false }
    resolveNextLesson(cancelled)
    const unsubscribe = onBundleChange(() => resolveNextLesson(cancelled))
    return () => {
      cancelled.current = true
      unsubscribe()
    }
    // Re-resolve when the child switches or their level changes (e.g. after assessment).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [child.id, child.current_level_id])

  useEffect(() => {
    setLessonBundleActive(state === 'lesson')
    return () => { setLessonBundleActive(false) }
  }, [state])

  // Auto-speak and reveal buttons after 2.5 s when level completes.
  useEffect(() => {
    if (state !== 'level_complete') {
      setShowCompletionButtons(false)
      return
    }
    speak(t('learner.lesson_loop.complete_heading'))
    const id = setTimeout(() => setShowCompletionButtons(true), 2500)
    return () => clearTimeout(id)
  }, [state, speak, t])

  const handleLessonComplete = async (score: number) => {
    const lesson = lessons[lessonIndex]
    if (!lesson || !bundle) return

    const existingProgress = await db.progress
      .where('[child_id+lesson_id]')
      .equals([child.id, lesson.lesson_id])
      .first()
    const progressId = existingProgress?.id ?? crypto.randomUUID()
    const now = Date.now()

    await db.progress.put({
      id: progressId,
      child_id: child.id,
      lesson_id: lesson.lesson_id,
      status: 'completed',
      score,
      client_ts: now,
      synced_at: null,
    })

    await db.sync_queue.put({
      id: `progress:${progressId}`,
      table: 'progress',
      row_id: progressId,
      client_ts: now,
    })

    pushSync()

    // Re-pick using adaptivity with the updated progress.
    const lessonIds = bundle.lessons.map(l => l.lesson_id)
    const updatedProgress = await db.progress
      .where('child_id').equals(child.id)
      .filter(p => lessonIds.includes(p.lesson_id))
      .toArray()

    const mastered = updatedProgress.filter(p => (p.score ?? 0) >= MASTERY_THRESHOLD).length
    setMasteredCount(mastered)

    const nextIndex = pickNextLesson(lessonIds, updatedProgress)
    if (nextIndex === -1) {
      setState('level_complete')
    } else {
      setLessonIndex(nextIndex)
    }
  }

  const handleRestart = () => {
    setLessonIndex(0)
    setState('lesson')
  }

  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <span className="text-primary/30 text-2xl">...</span>
      </div>
    )
  }

  if (state === 'level_complete') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-4">
        <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center">
          <span className="text-4xl text-accent font-strong">★</span>
        </div>
        <h2 className="text-2xl font-strong text-primary text-center">
          {t('learner.lesson_loop.complete_heading')}
        </h2>
        <p className="text-center text-primary/60">
          {t('learner.lesson_loop.complete_body')}
        </p>
        {showCompletionButtons && (
          <>
            <button
              className="min-h-touch bg-accent text-white text-xl font-strong rounded-xl px-8 py-4 active:scale-95 transition-transform"
              onClick={handleRestart}
            >
              {t('learner.lesson_loop.start_over')}
            </button>
            <button
              className="text-sm text-primary/40 underline min-h-touch px-2"
              onClick={onSwitchChild}
            >
              {t('learner.lesson_loop.switch_child')}
            </button>
          </>
        )}
      </div>
    )
  }

  const currentLesson = lessons[lessonIndex]
  if (!currentLesson || !bundle) return null

  const progressPct = totalLessons > 0 ? Math.round((masteredCount / totalLessons) * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Level header */}
      <div className="bg-primary/5 rounded-xl p-3 flex justify-between items-center">
        <div>
          <p className="text-xs text-primary/60 uppercase tracking-wide">
            {t('learner.lesson_loop.level_label')}
          </p>
          <p className="text-lg font-strong text-primary">{t(`levels.${bundle.level_name.toLowerCase()}`)}</p>
        </div>
        <p className="text-sm text-primary/60">
          {t('learner.lesson_loop.lessons_mastered', {
            mastered: masteredCount,
            total: totalLessons,
          })}
        </p>
      </div>

      {/* High-contrast progress bar */}
      <div
        className="w-full h-3 bg-primary/15 rounded-full overflow-hidden"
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

      {/* Child name + switch */}
      <div className="flex justify-between items-center px-1">
        <p className="text-primary font-strong">{child.name}</p>
        <button
          className="text-sm text-accent underline min-h-touch px-2"
          onClick={onSwitchChild}
        >
          {t('learner.lesson_loop.switch_child')}
        </button>
      </div>

      <LessonCard
        key={currentLesson.lesson_id}
        content={currentLesson}
        onComplete={handleLessonComplete}
      />
    </div>
  )
}
