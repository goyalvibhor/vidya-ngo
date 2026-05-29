import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSpeech } from '../hooks/useSpeech'
import type { LessonContent } from '../content/letter-level'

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
  const isLast = itemIndex === content.items.length - 1

  const advance = (recognized: boolean) => {
    const newRecognized = recognized ? recognizedCount + 1 : recognizedCount
    if (isLast) {
      const score = Math.round((newRecognized / content.items.length) * 100)
      onComplete(score)
    } else {
      if (recognized) setRecognizedCount(c => c + 1)
      setItemIndex(i => i + 1)
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <p className="text-sm text-primary/50">
        {t('learner.lesson_loop.lesson_progress', {
          current: itemIndex + 1,
          total: content.items.length,
        })}
      </p>

      {/* Letter card — full tap area to play audio */}
      <button
        className="w-56 h-56 bg-accent/10 border-4 border-accent rounded-3xl flex flex-col items-center justify-center gap-3 active:scale-95 transition-transform"
        onClick={() => speak(`${item.letter}. ${item.word}`)}
        aria-label={t('learner.lesson_loop.tap_to_hear')}
      >
        <span className="text-8xl font-strong text-primary leading-none">{item.letter}</span>
        <span className="text-xl text-primary/70">{item.word}</span>
      </button>

      <p className="text-sm text-primary/40">{t('learner.lesson_loop.tap_to_hear')}</p>

      <div className="flex gap-4 mt-2">
        <button
          className="min-h-touch px-6 py-3 border-2 border-primary/30 text-primary rounded-xl text-lg active:scale-95 transition-transform"
          onClick={() => advance(false)}
        >
          {t('learner.lesson_loop.skip')}
        </button>
        <button
          className="min-h-touch px-6 py-3 bg-accent text-white rounded-xl text-lg font-strong active:scale-95 transition-transform"
          onClick={() => advance(true)}
        >
          {t('learner.lesson_loop.got_it')}
        </button>
      </div>
    </div>
  )
}
