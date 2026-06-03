/**
 * Multi-step input for 'step' type items.
 * Guided (showHints=true): shows per-step hint on wrong answer; child retries that step.
 * Independent/checktest (showHints=false): records wrong and advances immediately.
 */

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { StepAnswer } from '../../../lib/numeracyChecker'
import AudioButton from './AudioButton'

interface Props {
  answer: StepAnswer
  /** true for guided items; false for independent and checktest */
  showHints: boolean
  onComplete: (values: number[], allCorrect: boolean) => void
  submitLabel: string
}

export default function StepInput({ answer, showHints, onComplete, submitLabel }: Props) {
  const { t } = useTranslation()
  const [stepIdx, setStepIdx] = useState(0)
  const [completedValues, setCompletedValues] = useState<number[]>([])
  const [inputVal, setInputVal] = useState('')
  const [stepHint, setStepHint] = useState<string | null>(null)
  const [stepState, setStepState] = useState<'idle' | 'correct' | 'wrong'>('idle')

  const step = answer.steps[stepIdx]
  if (!step) return null

  function submit() {
    const num = parseInt(inputVal, 10)
    if (isNaN(num)) return

    if (num === step.value) {
      const newValues = [...completedValues, num]
      setStepState('correct')
      setStepHint(null)

      if (stepIdx + 1 >= answer.steps.length) {
        // All steps done correctly
        setTimeout(() => onComplete(newValues, true), 500)
      } else {
        setTimeout(() => {
          setCompletedValues(newValues)
          setStepIdx(s => s + 1)
          setInputVal('')
          setStepState('idle')
        }, 500)
      }
    } else {
      setStepState('wrong')
      if (showHints) {
        setStepHint(step.hint ?? answer.hint ?? null)
        // Child retries the same step — no advancement
      } else {
        // Independent/checktest: record wrong answer values collected so far
        const wrongValues = [...completedValues, num]
        setTimeout(() => onComplete(wrongValues, false), 700)
      }
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') submit()
  }

  function retryStep() {
    setInputVal('')
    setStepState('idle')
    setStepHint(null)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Step counter */}
      <p className="text-xs text-primary/40 text-center">
        {t('track2.loop.step_of', { current: stepIdx + 1, total: answer.steps.length })}
      </p>

      {/* Step prompt */}
      <div className="flex items-start gap-3 bg-primary/5 rounded-xl p-4">
        {step.audio_url && (
          <AudioButton audioUrl={step.audio_url} label={step.prompt} />
        )}
        <p className="text-lg text-primary leading-snug">{step.prompt}</p>
      </div>

      {/* Hint (guided only, shown after wrong answer) */}
      {stepHint && (
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-3">
          <p className="text-sm text-primary">{stepHint}</p>
        </div>
      )}

      {/* Correct indicator */}
      {stepState === 'correct' && (
        <p className="text-center text-accent font-strong text-lg">✓</p>
      )}

      {/* Input + submit (hidden while we wait for next step after correct) */}
      {stepState !== 'correct' && (
        <>
          <input
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="?"
            aria-label={step.prompt}
            className="w-36 h-16 text-4xl font-strong text-center text-primary
              border-2 border-primary/30 rounded-xl self-center
              focus:border-accent focus:outline-none bg-white"
          />

          {stepState === 'wrong' && showHints ? (
            <button
              type="button"
              onClick={retryStep}
              className="min-h-touch w-full border-2 border-accent text-accent text-lg font-strong
                rounded-xl px-8 py-3 active:scale-95 transition-transform"
            >
              {t('track2.loop.try_again')}
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={!inputVal.trim()}
              className="min-h-touch w-full bg-accent text-white text-lg font-strong
                rounded-xl px-8 py-3 active:scale-95 transition-transform disabled:opacity-50"
            >
              {submitLabel}
            </button>
          )}
        </>
      )}
    </div>
  )
}
