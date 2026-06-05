/**
 * GapDisplay — shows a child's grade gap in an encouraging, forward-looking way.
 *
 * SPEC §3: "Express the gap to humans gently and constructively, never as
 * failure: framing is 'here's where we'll get you to,' not 'your child is behind.'"
 *
 * Used at the end of entry placement and in the parent / volunteer view.
 */

import React from 'react'
import { useTranslation } from 'react-i18next'
import { gapMessageKey, placementGap } from '../lib/placement'

interface Props {
  enrolledGrade: number
  /** Highest grade_equivalent the child has demonstrated (baseline or current) */
  demonstratedGrade: number
  /**
   * If provided, shows the gap-closure delta (baseline vs current).
   * Pass the same value as demonstratedGrade when no progress has been made.
   */
  baselineGrade?: number
  childName?: string
}

export default function GapDisplay({ enrolledGrade, demonstratedGrade, baselineGrade, childName }: Props) {
  const { t } = useTranslation()
  const gap = placementGap(enrolledGrade, demonstratedGrade)
  const baselineGap = baselineGrade !== undefined
    ? placementGap(enrolledGrade, baselineGrade)
    : gap
  const gapClosed = baselineGap - gap

  const msgKey = gapMessageKey(gap)

  // Progress bar: 0 % if at the floor, 100 % if at grade level
  // Max grade = 5; floor = 1 → range is 4 grades
  const GRADE_RANGE = 4
  const progressPct = Math.round(
    Math.min(100, Math.max(0, ((demonstratedGrade - 1) / GRADE_RANGE) * 100)),
  )

  return (
    <div className="flex flex-col gap-4">
      {/* Encouraging message */}
      <div className="bg-accent/10 rounded-xl p-4 text-center">
        <p className="text-base font-strong text-primary leading-snug">
          {childName
            ? t('track2.placement.gap.message_named', {
                name: childName,
                ...getGapParams(gap, enrolledGrade, demonstratedGrade),
              })
            : t(msgKey, getGapParams(gap, enrolledGrade, demonstratedGrade))}
        </p>
      </div>

      {/* Grade ladder visual */}
      <div className="flex flex-col gap-2">
        {/* Demonstrated level */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-primary/60">{t('track2.placement.gap.demonstrated_label')}</span>
          <span className="font-strong text-primary">
            {t('track2.placement.gap.grade_n', { grade: demonstratedGrade })}
          </span>
        </div>

        {/* Progress bar toward enrolled grade */}
        <div
          className="relative w-full h-4 bg-primary/10 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={demonstratedGrade}
          aria-valuemin={1}
          aria-valuemax={enrolledGrade}
          aria-label={t('track2.placement.gap.progress_label')}
        >
          <div
            className="h-full bg-accent rounded-full transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Enrolled grade target */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-primary/60">{t('track2.placement.gap.enrolled_label')}</span>
          <span className="font-strong text-accent">
            {t('track2.placement.gap.grade_n', { grade: enrolledGrade })}
          </span>
        </div>
      </div>

      {/* Gap closed badge (only when some progress has been made) */}
      {gapClosed > 0 && (
        <div className="bg-accent text-white rounded-xl px-4 py-3 text-center">
          <p className="font-strong">
            🎉 {t('track2.placement.gap.closed_n', { n: gapClosed })}
          </p>
        </div>
      )}

      {/* Grade gap number (secondary) */}
      {gap > 0 && (
        <p className="text-xs text-primary/40 text-center">
          {t('track2.placement.gap.gap_n', { n: gap })}
        </p>
      )}
    </div>
  )
}

/** Build the i18n interpolation params for gap messages */
function getGapParams(gap: number, enrolledGrade: number, demonstratedGrade: number) {
  return {
    gap,
    enrolledGrade,
    demonstratedGrade,
  }
}
