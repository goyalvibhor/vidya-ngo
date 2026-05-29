import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { computeLessonScore } from '../../../lib/scoring'
import { useSpeech } from '../hooks/useSpeech'
import type { LessonContent } from '../content/reading-bundles'

interface Props {
  content: LessonContent
  onComplete: (score: number) => void
}

export default function LessonCard({ content, onComplete }: Props) {
  const { t } = useTranslation()
  const { speak } = useSpeech()
  const [itemIndex, setItemIndex] = useState(0)
  const [recognizedCount, setRecognizedCount] = useState(0)

  const item = content.items[itemIndex]
  if (!item) return null
  const isLast = itemIndex === content.items.length - 1
  const isLongText = item.display.length > 28

  const advance = (recognized: boolean) => {
    const newRecognized = recognized ? recognizedCount + 1 : recognizedCount
    if (isLast) {
      onComplete(computeLessonScore(newRecognized, content.items.length))
    } else {
      if (recognized) setRecognizedCount(c => c + 1)
      setItemIndex(i => i + 1)
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <h2 className="text-xl font-strong text-primary text-center">{content.title}</h2>
      <button
        className="text-sm text-primary/60 underline"
        onClick={() => speak(content.instruction)}
      >
        {content.instruction}
      </button>

      <p className="text-sm text-primary/60">
        {t('learner.lesson_loop.lesson_progress', {
          current: itemIndex + 1,
          total: content.items.length,
        })}
      </p>

      <button
        className="min-h-56 w-full max-w-sm bg-accent/10 border-4 border-accent rounded-3xl flex flex-col items-center justify-center gap-3 p-5 active:scale-95 transition-transform"
        onClick={() => speak(item.audioText)}
        aria-label={t('learner.lesson_loop.tap_to_hear')}
      >
        <span className={`${isLongText ? 'text-2xl leading-relaxed' : 'text-7xl leading-none'} font-strong text-primary text-center`}>
          {item.display}
        </span>
        <span className="text-xl text-primary/70 text-center">{item.supportText}</span>
      </button>

      <p className="text-sm text-primary/60">{t('learner.lesson_loop.tap_to_hear')}</p>

      <div className="flex gap-3 w-full max-w-sm mt-2">
        <button
          className="flex-1 min-h-touch px-4 py-3 border-2 border-primary/30 text-primary rounded-xl text-lg active:scale-95 transition-transform"
          onClick={() => advance(false)}
        >
          {t('learner.lesson_loop.skip')}
        </button>
        <button
          className="flex-1 min-h-touch px-4 py-3 bg-accent text-white rounded-xl text-lg font-strong active:scale-95 transition-transform"
          onClick={() => advance(true)}
        >
          {t('learner.lesson_loop.got_it')}
        </button>
      </div>
    </div>
  )
}
