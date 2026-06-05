import React from 'react'
import { useTranslation } from 'react-i18next'
import AudioButton from './AudioButton'

interface Props {
  childName: string
  enrolledGrade: number
  demonstratedGrade: number
  onDone: () => void
}

export default function ParentBriefing({ childName, enrolledGrade, demonstratedGrade, onDone }: Props) {
  const { t } = useTranslation()
  const gap = Math.max(0, enrolledGrade - (demonstratedGrade > 0 ? demonstratedGrade : 1))

  const body = gap > 0
    ? t('track2.parent_briefing.body_gap', {
        name: childName,
        demonstrated: demonstratedGrade > 0 ? demonstratedGrade : 1,
        enrolled: enrolledGrade,
        gap,
      })
    : t('track2.parent_briefing.body_at_grade', { name: childName, grade: enrolledGrade })

  const fullText = [
    t('track2.parent_briefing.heading'),
    body,
    t('track2.parent_briefing.daily_goal'),
    t('track2.parent_briefing.instruction'),
  ].join(' ')

  return (
    <div className="flex flex-col gap-6 py-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <h2 className="text-xl font-strong text-primary">
          {t('track2.parent_briefing.heading')}
        </h2>
        <AudioButton audioUrl={null} label={fullText} className="shrink-0" />
      </div>

      {/* Gap summary card */}
      <div className="bg-accent/10 rounded-2xl p-4 space-y-1">
        <p className="text-base text-primary leading-relaxed">{body}</p>
      </div>

      {/* Daily goal */}
      <div className="flex items-start gap-3 bg-primary/5 rounded-xl p-4">
        <span className="text-2xl shrink-0" aria-hidden="true">⏱</span>
        <p className="text-base text-primary leading-relaxed">
          {t('track2.parent_briefing.daily_goal')}
        </p>
      </div>

      {/* Instruction */}
      <div className="flex items-start gap-3 bg-primary/5 rounded-xl p-4">
        <span className="text-2xl shrink-0" aria-hidden="true">📱</span>
        <p className="text-base text-primary leading-relaxed">
          {t('track2.parent_briefing.instruction')}
        </p>
      </div>

      {/* Check-in reminder */}
      <div className="flex items-start gap-3 bg-primary/5 rounded-xl p-4">
        <span className="text-2xl shrink-0" aria-hidden="true">🤝</span>
        <p className="text-base text-primary leading-relaxed">
          {t('track2.parent_briefing.checkin')}
        </p>
      </div>

      {/* Done button */}
      <button
        className="min-h-touch w-full bg-accent text-white text-lg font-strong rounded-xl px-6 py-4 active:scale-95 transition-transform"
        onClick={onDone}
      >
        {t('track2.parent_briefing.done_btn')}
      </button>
    </div>
  )
}
