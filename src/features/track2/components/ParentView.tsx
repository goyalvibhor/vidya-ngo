import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../../lib/supabaseClient'
import type { ChildProfile } from '../../../lib/db'
import { computeGap, demonstratedLevelGrade } from '../../../lib/numeracyChecker'
import AudioButton from './AudioButton'

interface Topic {
  id: string
  rank: number
  grade_equivalent: number
}

interface ViewData {
  enrolledGrade: number
  demonstratedGrade: number
  baselineDemonstratedGrade: number
  currentGap: number
  baselineGap: number
  masteredCount: number
  topicsToGradeLevel: number
  totalTopics: number
}

interface Props {
  child: ChildProfile
  onBack: () => void
}

// Tips keyed by demonstrated grade band (0 = not yet assessed)
function getTipKeys(grade: number): string[] {
  if (grade <= 0) return ['track2.parent_view.tips.g0_a', 'track2.parent_view.tips.g0_b', 'track2.parent_view.tips.g0_c']
  if (grade === 1) return ['track2.parent_view.tips.g1_a', 'track2.parent_view.tips.g1_b', 'track2.parent_view.tips.g1_c']
  if (grade === 2) return ['track2.parent_view.tips.g2_a', 'track2.parent_view.tips.g2_b', 'track2.parent_view.tips.g2_c']
  if (grade === 3) return ['track2.parent_view.tips.g3_a', 'track2.parent_view.tips.g3_b', 'track2.parent_view.tips.g3_c']
  if (grade === 4) return ['track2.parent_view.tips.g4_a', 'track2.parent_view.tips.g4_b', 'track2.parent_view.tips.g4_c']
  return ['track2.parent_view.tips.g5_a', 'track2.parent_view.tips.g5_b', 'track2.parent_view.tips.g5_c']
}

export default function ParentView({ child, onBack }: Props) {
  const { t } = useTranslation()
  const [data, setData] = useState<ViewData | null>(null)
  const [loading, setLoading] = useState(true)

  const userId = child.server_user_id

  useEffect(() => {
    if (!userId || !supabase) { setLoading(false); return }
    void load()
  }, [userId])

  async function load() {
    setLoading(true)
    try {
      const [profileRes, topicsRes, passedRes, placementRes] = await Promise.all([
        supabase!.from('numeracy_learner_profile').select('enrolled_grade').eq('user_id', userId).maybeSingle(),
        supabase!.from('numeracy_topics').select('id, rank, grade_equivalent').order('rank'),
        supabase!.from('numeracy_checktest_results').select('topic_id').eq('user_id', userId).eq('passed', true),
        supabase!.from('numeracy_placements').select('topic_id').eq('user_id', userId).eq('kind', 'entry').order('taken_at').limit(1).maybeSingle(),
      ])

      if (!profileRes.data) { setLoading(false); return }

      const enrolled = profileRes.data.enrolled_grade as number
      const topics   = (topicsRes.data ?? []) as Topic[]
      const passed   = (passedRes.data ?? []).map((r: { topic_id: string }) => r.topic_id)

      const currentDemo  = demonstratedLevelGrade(passed, topics)
      let baselineDemo   = 0
      if (placementRes.data?.topic_id) {
        const t = topics.find(tp => tp.id === placementRes.data!.topic_id)
        baselineDemo = t?.grade_equivalent ?? 0
      }

      const topicsToGradeLevel = topics.filter(
        t => t.grade_equivalent <= enrolled && !passed.includes(t.id)
      ).length

      setData({
        enrolledGrade: enrolled,
        demonstratedGrade: currentDemo,
        baselineDemonstratedGrade: baselineDemo,
        currentGap: computeGap(currentDemo, enrolled),
        baselineGap: computeGap(baselineDemo, enrolled),
        masteredCount: passed.length,
        topicsToGradeLevel,
        totalTopics: topics.length,
      })
    } catch {
      // offline — leave null
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-center text-primary/50 animate-pulse">{t('track2.loop.loading')}</div>
    )
  }

  if (!data) {
    return (
      <div className="p-6 space-y-4">
        <button className="text-sm text-accent underline min-h-touch px-1" onClick={onBack}>
          ← {t('track2.parent_view.back')}
        </button>
        <p className="text-primary/60 text-sm">{t('track2.no_sync.body')}</p>
      </div>
    )
  }

  const tipKeys = getTipKeys(data.demonstratedGrade)
  const gapClosed = data.baselineGap - data.currentGap

  return (
    <div className="flex flex-col gap-5">
      {/* Back */}
      <button className="text-sm text-accent underline self-start min-h-touch px-1" onClick={onBack}>
        ← {t('track2.parent_view.back')}
      </button>

      {/* Title */}
      <h2 className="text-xl font-strong text-primary">
        {t('track2.parent_view.heading', { name: child.name })}
      </h2>

      {/* Level summary card */}
      <div className="bg-accent/10 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-primary/50">{t('track2.parent_view.level_label')}</p>
            <p className="font-strong text-primary text-lg">
              {data.demonstratedGrade > 0
                ? t('track2.parent_view.grade_n', { grade: data.demonstratedGrade })
                : t('track2.parent_view.not_assessed')}
            </p>
          </div>
          <div>
            <p className="text-xs text-primary/50">{t('track2.parent_view.enrolled_label')}</p>
            <p className="font-strong text-primary text-lg">
              {t('track2.parent_view.grade_n', { grade: data.enrolledGrade })}
            </p>
          </div>
          <div>
            <p className="text-xs text-primary/50">{t('track2.parent_view.gap_label')}</p>
            <p className={`font-strong text-lg ${data.currentGap === 0 ? 'text-green-700' : 'text-primary'}`}>
              {data.currentGap === 0
                ? t('track2.parent_view.at_grade')
                : t('track2.parent_view.gap_n', { n: data.currentGap })}
            </p>
          </div>
          <div>
            <p className="text-xs text-primary/50">{t('track2.parent_view.mastered_label')}</p>
            <p className="font-strong text-primary text-lg">
              {t('track2.parent_view.mastered_count', {
                count: data.masteredCount,
                total: data.totalTopics,
              })}
            </p>
          </div>
        </div>

        {/* Keep going message */}
        {data.topicsToGradeLevel > 0 && (
          <p className="text-sm text-accent font-strong border-t border-accent/20 pt-2">
            {t('track2.parent_view.keep_going', { n: data.topicsToGradeLevel })}
          </p>
        )}
        {data.topicsToGradeLevel === 0 && data.currentGap === 0 && (
          <p className="text-sm text-green-700 font-strong border-t border-green-200 pt-2">
            {t('track2.parent_view.at_grade_msg')}
          </p>
        )}
      </div>

      {/* Progress trend card */}
      {data.baselineDemonstratedGrade > 0 && (
        <div className="border border-primary/10 rounded-xl p-4 space-y-2">
          <p className="text-xs font-strong text-primary/50 uppercase tracking-wide">
            {t('track2.parent_view.trend_heading')}
          </p>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <p className="text-xs text-primary/50">{t('track2.parent_view.trend_start')}</p>
              <p className="font-strong text-primary">
                {t('track2.parent_view.gap_n', { n: data.baselineGap })}
              </p>
            </div>
            <span className="text-accent text-xl flex-1 text-center">→</span>
            <div className="text-center">
              <p className="text-xs text-primary/50">{t('track2.parent_view.trend_now')}</p>
              <p className={`font-strong ${data.currentGap < data.baselineGap ? 'text-green-700' : 'text-primary'}`}>
                {t('track2.parent_view.gap_n', { n: data.currentGap })}
              </p>
            </div>
          </div>
          {gapClosed > 0 && (
            <p className="text-sm text-green-700 font-strong text-center pt-1">
              🎉 {t('track2.parent_view.gap_closed_n', { n: gapClosed })}
            </p>
          )}
        </div>
      )}

      {/* How to help at home */}
      <div className="space-y-3">
        <p className="text-xs font-strong text-primary/50 uppercase tracking-wide">
          {t('track2.parent_view.tips_heading')}
        </p>
        {tipKeys.map((key, i) => {
          const tip = t(key)
          return (
            <div
              key={i}
              className="flex items-start gap-3 bg-primary/5 rounded-xl p-3"
            >
              <AudioButton audioUrl={null} label={tip} className="shrink-0 w-9 h-9" />
              <p className="text-sm text-primary leading-relaxed pt-0.5">{tip}</p>
            </div>
          )
        })}
      </div>

      {/* Daily goal reminder */}
      <div className="flex items-start gap-3 bg-accent/5 rounded-xl p-3 border border-accent/20">
        <span className="text-xl shrink-0" aria-hidden="true">⏱</span>
        <p className="text-sm text-primary leading-relaxed">
          {t('track2.parent_briefing.daily_goal')}
        </p>
      </div>
    </div>
  )
}
