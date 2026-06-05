import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../lib/supabaseClient'
import AdminTopicDetail from './AdminTopicDetail'

interface Topic {
  id: string
  rank: number
  name: string
  grade_equivalent: number
  outcome_ref: string
  concept_count: number
  item_count: number
}

export default function AdminTopicsView() {
  const { t } = useTranslation()
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null)

  useEffect(() => { void load() }, [])

  async function load() {
    setLoading(true)
    if (!supabase) { setLoading(false); return }
    try {
      // Fetch topics and concept counts in parallel
      const [topicsRes, conceptsRes, itemsRes] = await Promise.all([
        supabase.from('numeracy_topics').select('id, rank, name, grade_equivalent, outcome_ref').order('rank'),
        supabase.from('numeracy_concepts').select('id, topic_id'),
        supabase.from('numeracy_items').select('id, concept_id'),
      ])

      const conceptsByTopic = new Map<string, string[]>()
      for (const c of (conceptsRes.data ?? [])) {
        if (!conceptsByTopic.has(c.topic_id)) conceptsByTopic.set(c.topic_id, [])
        conceptsByTopic.get(c.topic_id)!.push(c.id)
      }

      const itemsByConceptId = new Set((itemsRes.data ?? []).map((i: { concept_id: string }) => i.concept_id))
      const itemCountByTopic = new Map<string, number>()
      for (const [topicId, conceptIds] of conceptsByTopic.entries()) {
        itemCountByTopic.set(topicId, (itemsRes.data ?? []).filter((i: { concept_id: string }) => conceptIds.includes(i.concept_id)).length)
      }
      void itemsByConceptId // suppress unused warning

      setTopics((topicsRes.data ?? []).map((t: Omit<Topic, 'concept_count' | 'item_count'>) => ({
        ...t,
        concept_count: conceptsByTopic.get(t.id)?.length ?? 0,
        item_count: itemCountByTopic.get(t.id) ?? 0,
      })))
    } finally {
      setLoading(false)
    }
  }

  if (selectedTopicId) {
    return (
      <AdminTopicDetail
        topicId={selectedTopicId}
        onBack={() => { setSelectedTopicId(null); void load() }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-strong text-primary">{t('admin.topics_heading')}</h2>

      {loading && <p className="text-primary/50 animate-pulse">{t('track2.loop.loading')}</p>}

      {!loading && topics.map(topic => (
        <button
          key={topic.id}
          className="w-full text-left border border-primary/10 rounded-xl overflow-hidden active:bg-primary/5 transition-colors"
          onClick={() => setSelectedTopicId(topic.id)}
        >
          <div className="bg-primary/5 px-4 py-2 flex items-center justify-between">
            <div>
              <span className="text-xs text-primary/50 mr-2">Rank {topic.rank} · Grade {topic.grade_equivalent}</span>
              <span className="font-strong text-primary">{topic.name}</span>
            </div>
            <span className="text-accent text-sm shrink-0 ml-2">→</span>
          </div>
          <div className="px-4 py-2 text-xs text-primary/50 flex gap-4">
            <span>{topic.concept_count} concepts</span>
            <span>{topic.item_count} items</span>
            <span className="truncate flex-1">{topic.outcome_ref}</span>
          </div>
        </button>
      ))}
    </div>
  )
}
