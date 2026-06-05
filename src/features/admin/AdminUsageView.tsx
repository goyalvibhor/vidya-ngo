import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../lib/supabaseClient'

interface SiteStats {
  site_id: string
  site_name: string
  children_placed: number
  avg_baseline_gap: number
  avg_current_gap: number
  topics_completed_this_week: number
}

export default function AdminUsageView() {
  const { t } = useTranslation()
  const [stats, setStats] = useState<SiteStats[]>([])
  const [loading, setLoading] = useState(true)
  const [totalCompletions, setTotalCompletions] = useState(0)

  useEffect(() => { void load() }, [])

  async function load() {
    setLoading(true)
    if (!supabase) { setLoading(false); return }

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

    try {
      // All placements (entry/baseline) with enrolled grade and topic grade
      const [sitesRes, profilesRes, placementsRes, passedRes, eventsRes] = await Promise.all([
        supabase.from('sites').select('id, name'),
        supabase.from('numeracy_learner_profile').select('user_id, enrolled_grade'),
        supabase
          .from('numeracy_placements')
          .select('user_id, topic_id, kind, numeracy_topics!inner(grade_equivalent)')
          .eq('kind', 'baseline'),
        supabase
          .from('numeracy_checktest_results')
          .select('user_id, topic_id, numeracy_topics!inner(grade_equivalent)')
          .eq('passed', true),
        supabase
          .from('numeracy_events')
          .select('user_id, topic_id')
          .eq('event_type', 'topic_complete')
          .gte('taken_at', weekAgo),
      ])

      // Map user → site via users table
      const usersRes = await supabase.from('users').select('id, site_id').eq('role', 'learner')
      const userSite = new Map<string, string>()
      for (const u of (usersRes.data ?? [])) userSite.set(u.id, u.site_id)

      const sites = (sitesRes.data ?? []) as { id: string; name: string }[]
      const profiles = (profilesRes.data ?? []) as { user_id: string; enrolled_grade: number }[]
      type PlRow = { user_id: string; numeracy_topics: { grade_equivalent: number } | { grade_equivalent: number }[] }
      const placements = (placementsRes.data ?? []) as unknown as PlRow[]
      const passed = (passedRes.data ?? []) as unknown as PlRow[]
      const events = (eventsRes.data ?? []) as { user_id: string }[]

      const profileMap = new Map(profiles.map(p => [p.user_id, p.enrolled_grade]))
      const getGrade = (t: { grade_equivalent: number } | { grade_equivalent: number }[]): number =>
        Array.isArray(t) ? (t[0]?.grade_equivalent ?? 0) : t.grade_equivalent
      const placementMap = new Map(placements.map(p => [p.user_id, getGrade(p.numeracy_topics)]))

      // Current demonstrated grade per user (max grade_equivalent of passed topics)
      const currentGradeMap = new Map<string, number>()
      for (const p of passed) {
        const g = getGrade(p.numeracy_topics)
        const current = currentGradeMap.get(p.user_id) ?? 0
        if (g > current) currentGradeMap.set(p.user_id, g)
      }

      // Weekly completions by user
      const weeklyByUser = new Map<string, number>()
      for (const e of events) {
        weeklyByUser.set(e.user_id, (weeklyByUser.get(e.user_id) ?? 0) + 1)
      }
      setTotalCompletions(events.length)

      const siteStats: SiteStats[] = sites.map(site => {
        const siteUsers = [...userSite.entries()].filter(([, sid]) => sid === site.id).map(([uid]) => uid)
        const placed = siteUsers.filter(uid => profileMap.has(uid))

        const baselineGaps = placed.map(uid => {
          const enrolled = profileMap.get(uid) ?? 1
          const baseline = placementMap.get(uid) ?? 0
          return Math.max(0, enrolled - (baseline || 1))
        })
        const currentGaps = placed.map(uid => {
          const enrolled = profileMap.get(uid) ?? 1
          const current = currentGradeMap.get(uid) ?? (placementMap.get(uid) ?? 0)
          return Math.max(0, enrolled - (current || 1))
        })

        const avg = (arr: number[]) => arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length * 10) / 10 : 0

        return {
          site_id: site.id,
          site_name: site.name,
          children_placed: placed.length,
          avg_baseline_gap: avg(baselineGaps),
          avg_current_gap: avg(currentGaps),
          topics_completed_this_week: siteUsers.reduce((sum, uid) => sum + (weeklyByUser.get(uid) ?? 0), 0),
        }
      }).filter(s => s.children_placed > 0)

      setStats(siteStats)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-strong text-primary">{t('admin.usage_heading')}</h2>
        <button className="text-sm text-accent underline min-h-touch px-1" onClick={() => void load()}>
          {t('admin.refresh')}
        </button>
      </div>

      {/* Total this week */}
      <div className="bg-accent/10 rounded-2xl px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">📊</span>
        <p className="text-base text-primary">
          <span className="font-strong">{totalCompletions}</span>{' '}
          {t('admin.total_completions_this_week')}
        </p>
      </div>

      {loading && <p className="text-primary/50 animate-pulse">{t('track2.loop.loading')}</p>}

      {!loading && stats.length === 0 && (
        <p className="text-primary/50 text-sm py-4 text-center">{t('admin.no_data')}</p>
      )}

      {!loading && stats.map(site => (
        <div key={site.site_id} className="border border-primary/10 rounded-xl overflow-hidden">
          <div className="bg-primary/5 px-4 py-2">
            <p className="font-strong text-primary">{site.site_name}</p>
            <p className="text-xs text-primary/50">{site.children_placed} {t('admin.children_placed')}</p>
          </div>
          <div className="px-4 py-3 grid grid-cols-3 gap-2 text-sm">
            <div>
              <p className="text-xs text-primary/50">{t('admin.avg_baseline_gap')}</p>
              <p className="font-strong text-primary">{site.avg_baseline_gap}</p>
            </div>
            <div>
              <p className="text-xs text-primary/50">{t('admin.avg_current_gap')}</p>
              <p className={`font-strong ${site.avg_current_gap < site.avg_baseline_gap ? 'text-green-700' : 'text-primary'}`}>
                {site.avg_current_gap}
              </p>
            </div>
            <div>
              <p className="text-xs text-primary/50">{t('admin.completions_this_week')}</p>
              <p className="font-strong text-accent">{site.topics_completed_this_week}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
