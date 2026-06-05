import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../lib/supabaseClient'
import type { ChildProfile } from '../../lib/db'
import { demonstratedLevelGrade } from '../../lib/numeracyChecker'
import NumeracyLoop from './components/NumeracyLoop'
import EntryPlacement from './components/EntryPlacement'
import TopicSelect from './components/TopicSelect'
import ParentBriefing from './components/ParentBriefing'
import ParentView from './components/ParentView'

interface Topic {
  id: string
  rank: number
  name: string
  grade_equivalent: number
}

type View = 'loading' | 'no_server_id' | 'placement' | 'briefing' | 'topic_select' | 'loop' | 'all_done' | 'parent'

interface Props {
  child: ChildProfile
}

export default function NumeracyTrack({ child }: Props) {
  const { t } = useTranslation()
  const [view, setView]                   = useState<View>('loading')
  const [enrolledGrade, setEnrolledGrade] = useState(1)
  const [briefingDemoGrade, setBriefingDemoGrade] = useState(0)
  const [allTopics, setAllTopics]         = useState<Topic[]>([])
  const [passedIds, setPassedIds]         = useState<string[]>([])
  const [currentTopicId, setCurrentTopicId] = useState<string | null>(null)

  const userId = child.server_user_id

  useEffect(() => {
    if (!userId) { setView('no_server_id'); return }
    void loadData()
  }, [userId])

  async function loadData() {
    setView('loading')
    if (!supabase) return
    try {
      const [profileRes, topicsRes, passedRes] = await Promise.all([
        supabase
          .from('numeracy_learner_profile')
          .select('enrolled_grade')
          .eq('user_id', userId)
          .maybeSingle(),
        supabase
          .from('numeracy_topics')
          .select('id, rank, name, grade_equivalent')
          .order('rank'),
        supabase
          .from('numeracy_checktest_results')
          .select('topic_id')
          .eq('user_id', userId)
          .eq('passed', true),
      ])

      const topics = (topicsRes.data ?? []) as Topic[]
      const passed = (passedRes.data ?? []).map((r: { topic_id: string }) => r.topic_id)

      setAllTopics(topics)
      setPassedIds(passed)

      if (!profileRes.data) {
        setView('placement')
        return
      }

      setEnrolledGrade(profileRes.data.enrolled_grade)
      const current = topics.find(t => !passed.includes(t.id)) ?? null
      setCurrentTopicId(current?.id ?? null)
      setView(current ? 'topic_select' : 'all_done')
    } catch {
      setView('loading')
    }
  }

  function handlePlacementComplete(grade: number, demonstratedTopicId: string) {
    setEnrolledGrade(grade)
    // Compute demo grade for the briefing from the already-loaded topics (may be empty
    // on first run; load them first then show the briefing).
    const demoTopic = allTopics.find(t => t.id === demonstratedTopicId)
    setBriefingDemoGrade(demoTopic?.grade_equivalent ?? 0)
    setView('briefing')
  }

  function handleTopicComplete() {
    if (!currentTopicId) return
    const newPassed = [...passedIds, currentTopicId]
    setPassedIds(newPassed)
    const next = allTopics.find(t => !newPassed.includes(t.id)) ?? null
    setCurrentTopicId(next?.id ?? null)
    setView(next ? 'topic_select' : 'all_done')
  }

  if (view === 'loading') {
    return (
      <div className="p-6 text-center text-primary/50 animate-pulse">
        {t('track2.loop.loading')}
      </div>
    )
  }

  if (view === 'no_server_id') {
    return (
      <div className="p-6 text-center space-y-2">
        <p className="font-strong text-primary">{t('track2.no_sync.heading')}</p>
        <p className="text-sm text-primary/60">{t('track2.no_sync.body')}</p>
      </div>
    )
  }

  if (view === 'placement') {
    return (
      <EntryPlacement
        userId={userId!}
        childName={child.name}
        onComplete={handlePlacementComplete}
      />
    )
  }

  if (view === 'briefing') {
    return (
      <ParentBriefing
        childName={child.name}
        enrolledGrade={enrolledGrade}
        demonstratedGrade={briefingDemoGrade}
        onDone={() => void loadData()}
      />
    )
  }

  if (view === 'all_done') {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-5xl">🎉</p>
        <p className="font-strong text-xl text-primary">
          {t('track2.topic_select.all_done')}
        </p>
      </div>
    )
  }

  if (view === 'topic_select') {
    return (
      <TopicSelect
        topics={allTopics}
        passedTopicIds={passedIds}
        currentTopicId={currentTopicId ?? ''}
        enrolledGrade={enrolledGrade}
        onStartTopic={() => setView('loop')}
        onParentView={() => setView('parent')}
      />
    )
  }

  if (view === 'parent') {
    return <ParentView child={child} onBack={() => setView('topic_select')} />
  }

  if (view === 'loop' && currentTopicId) {
    return (
      <NumeracyLoop
        topicId={currentTopicId}
        userId={userId!}
        enrolledGrade={enrolledGrade}
        demonstratedGrade={demonstratedLevelGrade(passedIds, allTopics)}
        onTopicComplete={handleTopicComplete}
      />
    )
  }

  return null
}
