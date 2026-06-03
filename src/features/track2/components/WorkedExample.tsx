/**
 * Passive "watch how it works" display for worked_example items.
 * Step items: child taps through each step; each step shows prompt + answer + explanation.
 * MCQ/numeric items: show the correct answer directly.
 */

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { McqAnswer, NumericAnswer, StepAnswer } from '../../../lib/numeracyChecker'
import type { NumeracyItem } from '../types'
import AudioButton from './AudioButton'

interface Props {
  item: NumeracyItem
  onDone: () => void
}

export default function WorkedExample({ item, onDone }: Props) {
  const { t } = useTranslation()
  const [stepIdx, setStepIdx] = useState(0)

  if (item.type === 'step') {
    const answer = item.answer as StepAnswer
    const step = answer.steps[stepIdx]
    const isLast = stepIdx + 1 >= answer.steps.length

    return (
      <div className="flex flex-col gap-4">
        {/* Item prompt */}
        <div className="flex items-start gap-3">
          <AudioButton audioUrl={item.audio_url} label={item.prompt} />
          <p className="text-xl font-strong text-primary leading-snug">{item.prompt}</p>
        </div>

        {/* Step counter */}
        <p className="text-xs text-primary/40 text-center">
          {t('track2.loop.step_of', { current: stepIdx + 1, total: answer.steps.length })}
        </p>

        {/* Step display */}
        <div className="bg-primary/5 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            {step.audio_url && (
              <AudioButton audioUrl={step.audio_url} label={step.prompt} />
            )}
            <p className="text-base text-primary leading-snug">{step.prompt}</p>
          </div>

          {/* Show the answer prominently */}
          <div className="flex items-center gap-3 pt-1">
            <span className="text-primary/40 text-sm">=</span>
            <span className="text-4xl font-strong text-accent">{step.value}</span>
          </div>

          {/* Explanation (why this step works) */}
          {step.explanation && (
            <p className="text-sm text-primary/60 italic border-t border-primary/10 pt-2">
              {step.explanation}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => isLast ? onDone() : setStepIdx(s => s + 1)}
          className="min-h-touch w-full bg-accent text-white text-lg font-strong
            rounded-xl px-8 py-3 active:scale-95 transition-transform"
        >
          {isLast ? t('track2.loop.next') : t('track2.loop.next_step')}
        </button>
      </div>
    )
  }

  // MCQ or numeric worked example — show correct answer directly
  const answerDisplay = item.type === 'mcq'
    ? (item.answer as McqAnswer).options[(item.answer as McqAnswer).correct_index]
    : String((item.answer as NumericAnswer).value)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <AudioButton audioUrl={item.audio_url} label={item.prompt} />
        <p className="text-xl font-strong text-primary leading-snug">{item.prompt}</p>
      </div>

      <div className="bg-primary/5 rounded-xl p-6 flex flex-col items-center gap-2">
        <span className="text-primary/40 text-sm">{t('track2.loop.worked_example')}</span>
        <span className="text-5xl font-strong text-accent">{answerDisplay}</span>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="min-h-touch w-full bg-accent text-white text-lg font-strong
          rounded-xl px-8 py-3 active:scale-95 transition-transform"
      >
        {t('track2.loop.next')}
      </button>
    </div>
  )
}
