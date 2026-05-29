import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db, type ChildProfile } from '../../../lib/db'
import { pushSync } from '../../../lib/sync'
import { LETTER_LESSONS } from '../content/letter-level'
import LessonCard from './LessonCard'

interface Props {
  child: ChildProfile
  onSwitchChild: () => void
}

type LoopState = 'loading' | 'lesson' | 'level_complete'

export default function LessonLoop({ child, onSwitchChild }: Props) {
  const { t } = useTranslation()
  const [state, setState] = useState<LoopState>('loading')
  const [lessonIndex, setLessonIndex] = useState(0)

  useEffect(() => {
    async function findFirstIncomplete() {
      // Must use toArray() + map — .keys() returns the primary key (progress.id),
      // not lesson_id, so it would never match.
      const completed = await db.progress
        .where('child_id').equals(child.id)
        .filter(p => p.status === 'completed')
        .toArray()
      const doneSet = new Set(completed.map(p => p.lesson_id))
      const first = LETTER_LESSONS.findIndex(l => !doneSet.has(l.lesson_id))
      if (first === -1) {
        setState('level_complete')
      } else {
        setLessonIndex(first)
        setState('lesson')
      }
    }
    findFirstIncomplete()
  }, [child.id])

  const handleLessonComplete = async (score: number) => {
    const lesson = LETTER_LESSONS[lessonIndex]
    if (!lesson) return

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

    const next = lessonIndex + 1
    if (next >= LETTER_LESSONS.length) {
      setState('level_complete')
    } else {
      setLessonIndex(next)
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
      </div>
    )
  }

  const currentLesson = LETTER_LESSONS[lessonIndex]

  return (
    <div className="flex flex-col gap-4">
      {/* Level + progress header */}
      <div className="bg-primary/5 rounded-xl p-3 flex justify-between items-center">
        <div>
          <p className="text-xs text-primary/40 uppercase tracking-wide">
            {t('learner.lesson_loop.level_label')}
          </p>
          <p className="text-lg font-strong text-primary">{t('levels.letter')}</p>
        </div>
        <p className="text-sm text-primary/50">
          {t('learner.lesson_loop.lesson_of', {
            current: lessonIndex + 1,
            total: LETTER_LESSONS.length,
          })}
        </p>
      </div>

      {/* Learner name + switch */}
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
