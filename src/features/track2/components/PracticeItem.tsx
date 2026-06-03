/**
 * Shared item display for guided, independent, and checktest items.
 *
 * Guided (isGuided=true):
 *   - Wrong answer shows the hint text and a "Try again" button.
 *   - Child retries until correct, then onComplete is called.
 *
 * Independent / checktest (isGuided=false):
 *   - Any answer (right or wrong) calls onComplete immediately.
 *   - Wrong answer shows an encouraging message briefly before advancing.
 *   - No hint text is shown.
 */

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { checkAnswer } from '../../../lib/numeracyChecker'
import type { CheckResult, GivenResponse, McqAnswer, NumericAnswer, StepAnswer } from '../../../lib/numeracyChecker'
import type { NumeracyItem } from '../types'
import AudioButton from './AudioButton'
import McqInput from './McqInput'
import NumericInput from './NumericInput'
import StepInput from './StepInput'

interface Props {
  item: NumeracyItem
  isGuided: boolean
  onComplete: (given: GivenResponse, result: CheckResult) => void
}

export default function PracticeItem({ item, isGuided, onComplete }: Props) {
  const { t } = useTranslation()
  const [mcqSelected, setMcqSelected] = useState<number | null>(null)
  const [numericValue, setNumericValue] = useState('')
  const [result, setResult] = useState<CheckResult | null>(null)
  const [locked, setLocked] = useState(false)

  // ── MCQ ───────────────────────────────────────────────────────────────────

  function submitMcq(index: number) {
    if (locked) return
    const given: GivenResponse = { selected_index: index }
    const r = checkAnswer(item.type, item.answer, given)
    setMcqSelected(index)
    setResult(r)

    if (r.correct) {
      setLocked(true)
      setTimeout(() => onComplete(given, r), 700)
    } else if (!isGuided) {
      // Independent/checktest: advance after brief feedback
      setLocked(true)
      setTimeout(() => onComplete(given, r), 900)
    }
    // Guided wrong: stay on item; retry button appears below
  }

  // ── Numeric ───────────────────────────────────────────────────────────────

  function submitNumeric() {
    if (locked) return
    const num = parseInt(numericValue, 10)
    if (isNaN(num)) return
    const given: GivenResponse = { value: num }
    const r = checkAnswer(item.type, item.answer, given)
    setResult(r)

    if (r.correct) {
      setLocked(true)
      setTimeout(() => onComplete(given, r), 600)
    } else if (!isGuided) {
      setLocked(true)
      setTimeout(() => onComplete(given, r), 900)
    }
  }

  // ── Step (delegated to StepInput) ─────────────────────────────────────────

  function handleStepComplete(values: number[], allCorrect: boolean) {
    const given: GivenResponse = { values }
    const r: CheckResult = { correct: allCorrect, wrong_step: allCorrect ? -1 : values.length - 1 }
    onComplete(given, r)
  }

  // ── Retry (guided only) ───────────────────────────────────────────────────

  function retry() {
    setResult(null)
    setMcqSelected(null)
    setNumericValue('')
    setLocked(false)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-5">
      {/* Prompt */}
      <div className="flex items-start gap-3">
        <AudioButton audioUrl={item.audio_url} label={item.prompt} className="mt-1" />
        <p className="text-2xl font-strong text-primary leading-snug">{item.prompt}</p>
      </div>

      {/* Feedback banner */}
      {result?.correct && (
        <div className="bg-accent/10 rounded-xl p-3 text-center">
          <p className="text-lg font-strong text-accent">✓ {t('track2.loop.correct')}</p>
        </div>
      )}
      {result && !result.correct && (
        <div className="bg-primary/5 border border-primary/15 rounded-xl p-3">
          <p className="text-base text-primary">{t('track2.loop.wrong_gentle')}</p>
          {isGuided && result.hint && (
            <p className="text-sm text-primary/60 mt-1">{result.hint}</p>
          )}
        </div>
      )}

      {/* MCQ */}
      {item.type === 'mcq' && !result?.correct && (
        <McqInput
          options={(item.answer as McqAnswer).options}
          selected={mcqSelected}
          onSelect={submitMcq}
          disabled={locked}
        />
      )}

      {/* Numeric */}
      {item.type === 'numeric' && !result?.correct && (
        <NumericInput
          value={numericValue}
          onChange={setNumericValue}
          onSubmit={submitNumeric}
          submitLabel={t('track2.loop.check_answer')}
          disabled={locked}
        />
      )}

      {/* Step */}
      {item.type === 'step' && !result?.correct && (
        <StepInput
          answer={item.answer as StepAnswer}
          showHints={isGuided}
          onComplete={handleStepComplete}
          submitLabel={t('track2.loop.check_answer')}
        />
      )}

      {/* Guided retry button */}
      {isGuided && result && !result.correct && item.type !== 'step' && (
        <button
          type="button"
          onClick={retry}
          className="min-h-touch w-full border-2 border-accent text-accent text-lg font-strong
            rounded-xl px-8 py-3 active:scale-95 transition-transform"
        >
          {t('track2.loop.try_again')}
        </button>
      )}
    </div>
  )
}
