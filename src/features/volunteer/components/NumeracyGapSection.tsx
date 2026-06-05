import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../../lib/supabaseClient'
import { computeGap, demonstratedLevelGrade } from '../../../lib/numeracyChecker'

interface PlacementRow {
  taken_at: string
  kind: string
  grade_equivalent: number
}

interface GapData {
  enrolledGrade: number
  baselineDemonstratedGrade: number
  currentDemonstratedGrade: number
  baselineGap: number
  currentGap: number
  placements: PlacementRow[]
}

interface Props {
  serverUserId: string | null
}

export default function NumeracyGapSection({ serverUserId }: Props) {
  const { t } = useTranslation()
  const [data, setData] = useState<GapData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!serverUserId) { setLoading(false); return }
    void load()
  }, [serverUserId])

  async function load() {
    setLoading(true)
    if (!supabase) { setLoading(false); return }
    try {
      const [profileRes, topicsRes, passedRes, placementRes, allPlacementsRes] = await Promise.all([
        supabase
          .from('numeracy_learner_profile')
          .select('enrolled_grade')
          .eq('user_id', serverUserId)
          .maybeSingle(),
        supabase
          .from('numeracy_topics')
          .select('id, grade_equivalent')
          .order('rank'),
        supabase
          .from('numeracy_checktest_results')
          .select('topic_id')
          .eq('user_id', serverUserId)
          .eq('passed', true),
        supabase
          .from('numeracy_placements')
          .select('topic_id, taken_at')
          .eq('user_id', serverUserId)
          .eq('kind', 'baseline')
          .order('taken_at')
          .limit(1)
          .maybeSingle(),
        supabase
          .from('numeracy_placements')
          .select('topic_id, taken_at, kind, numeracy_topics!inner(grade_equivalent)')
          .eq('user_id', serverUserId)
          .order('taken_at'),
      ])

      if (!profileRes.data) { setLoading(false); return }

      const enrolled    = profileRes.data.enrolled_grade as number
      const topics      = (topicsRes.data ?? []) as { id: string; grade_equivalent: number }[]
      const passedIds   = (passedRes.data ?? []).map((r: { topic_id: string }) => r.topic_id)
      const currentDemo = demonstratedLevelGrade(passedIds, topics)

      let baselineDemo = 0
      if (placementRes.data?.topic_id) {
        const topic = topics.find(t => t.id === placementRes.data!.topic_id)
        baselineDemo = topic?.grade_equivalent ?? 0
      }

      const placements: PlacementRow[] = (allPlacementsRes.data ?? []).map((p: Record<string, unknown>) => ({
        taken_at: p.taken_at as string,
        kind: p.kind as string,
        grade_equivalent: (p.numeracy_topics as { grade_equivalent: number } | null)?.grade_equivalent ?? 0,
      }))

      setData({
        enrolledGrade: enrolled,
        baselineDemonstratedGrade: baselineDemo,
        currentDemonstratedGrade: currentDemo,
        baselineGap: computeGap(baselineDemo, enrolled),
        currentGap: computeGap(currentDemo, enrolled),
        placements,
      })
    } catch {
      // Offline — section just won't show
    } finally {
      setLoading(false)
    }
  }

  if (!serverUserId || loading || !data) return null

  const gapClosed = data.baselineGap - data.currentGap

  return (
    <div className="border border-primary/10 rounded-xl overflow-hidden">
      <div className="bg-primary/5 px-4 py-2 flex items-center gap-2">
        <span className="text-base" aria-hidden="true">🔢</span>
        <p className="text-xs font-strong text-primary/60 uppercase tracking-wide">
          {t('volunteer.numeracy_gap.heading')}
        </p>
      </div>
      <div className="px-4 py-3 grid grid-cols-2 gap-3">
        {/* Enrolled grade */}
        <div>
          <p className="text-xs text-primary/50">{t('volunteer.numeracy_gap.enrolled_label')}</p>
          <p className="font-strong text-primary">
            {t('volunteer.numeracy_gap.grade_n', { grade: data.enrolledGrade })}
          </p>
        </div>
        {/* Current demonstrated grade */}
        <div>
          <p className="text-xs text-primary/50">{t('volunteer.numeracy_gap.current_label')}</p>
          <p className="font-strong text-primary">
            {data.currentDemonstratedGrade > 0
              ? t('volunteer.numeracy_gap.grade_n', { grade: data.currentDemonstratedGrade })
              : t('volunteer.numeracy_gap.not_placed')}
          </p>
        </div>
        {/* Baseline gap */}
        <div>
          <p className="text-xs text-primary/50">{t('volunteer.numeracy_gap.baseline_gap_label')}</p>
          <p className="font-strong text-primary">
            {data.baselineDemonstratedGrade > 0
              ? t('volunteer.numeracy_gap.gap_n', { n: data.baselineGap })
              : '—'}
          </p>
        </div>
        {/* Current gap + closure */}
        <div>
          <p className="text-xs text-primary/50">{t('volunteer.numeracy_gap.current_gap_label')}</p>
          <p className={`font-strong ${data.currentGap < data.baselineGap ? 'text-green-700' : 'text-primary'}`}>
            {t('volunteer.numeracy_gap.gap_n', { n: data.currentGap })}
            {gapClosed > 0 && (
              <span className="text-xs text-green-700 ml-1">
                ({t('volunteer.numeracy_gap.closed_n', { n: gapClosed })})
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Placement timeline */}
      {data.placements.length > 0 && (
        <div className="px-4 pb-3 border-t border-primary/10 pt-3">
          <p className="text-xs text-primary/50 mb-2">{t('volunteer.numeracy_gap.timeline_heading')}</p>
          <div className="space-y-1">
            {data.placements.map((p, i) => (
              <div key={i} className="flex justify-between text-xs text-primary/70">
                <span>
                  {p.kind === 'baseline'
                    ? t('volunteer.numeracy_gap.placement_baseline')
                    : t('volunteer.numeracy_gap.placement_reassessment')}
                  {' '}· {p.taken_at}
                </span>
                <span className="font-strong">
                  {t('volunteer.numeracy_gap.grade_n', { grade: p.grade_equivalent })}
                  {' '}(gap {computeGap(p.grade_equivalent, data.enrolledGrade)})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
