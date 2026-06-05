/**
 * Fetches placement items for the entry assessment.
 *
 * For each numeracy topic (in rank order), fetches up to
 * PLACEMENT_ITEMS_PER_TOPIC independent items.  Topics without any
 * independent items are omitted (they have no authored content yet).
 *
 * This is online-only — placement runs at onboarding where the volunteer
 * has connectivity.  No session cache is needed here.
 */

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../../lib/supabaseClient'
import { PLACEMENT_ITEMS_PER_TOPIC } from '../lib/placement'
import type { NumeracyItem } from '../types'

export interface PlacementTopic {
  id: string
  rank: number
  grade_equivalent: number
  name: string
}

export interface PlacementQuestion {
  topic: PlacementTopic
  item: NumeracyItem
}

interface State {
  questions: PlacementQuestion[]
  /** The lowest-rank topic id — used as the fallback for computeDemonstratedLevel */
  fallbackTopicId: string | null
  /** grade_equivalent of the fallback topic */
  fallbackGrade: number
  loading: boolean
  error: string | null
}

export function usePlacementContent(): State {
  const { i18n } = useTranslation()
  const [state, setState] = useState<State>({
    questions: [], fallbackTopicId: null, fallbackGrade: 1,
    loading: true, error: null,
  })

  useEffect(() => {
    let cancelled = false
    setState(s => ({ ...s, loading: true, error: null }))

    async function load() {
      if (!supabase) {
        setState(s => ({ ...s, loading: false, error: 'offline' }))
        return
      }

      const lang = i18n.language?.startsWith('hi') ? 'hi' : 'en'

      try {
        // 1. All topics (ordered by rank)
        const { data: topics, error: tErr } = await supabase
          .from('numeracy_topics')
          .select('id, rank, grade_equivalent, name')
          .order('rank')
        if (tErr) throw tErr

        // 2. All concepts (need topic_id for each concept)
        const { data: concepts, error: cErr } = await supabase
          .from('numeracy_concepts')
          .select('id, topic_id')
        if (cErr) throw cErr

        // 3. All independent items for the active language
        const { data: items, error: iErr } = await supabase
          .from('numeracy_items')
          .select('*')
          .eq('role', 'independent')
          .eq('language', lang)
          .order('id')   // stable ordering
        if (iErr) throw iErr

        if (cancelled) return

        // Client-side join: map concept_id → topic_id
        const conceptToTopic = new Map<string, string>()
        for (const c of concepts ?? []) conceptToTopic.set(c.id, c.topic_id)

        // Group items by topic_id, keeping only PLACEMENT_ITEMS_PER_TOPIC each
        const itemsByTopic = new Map<string, NumeracyItem[]>()
        for (const raw of items ?? []) {
          const item = raw as NumeracyItem
          const topicId = conceptToTopic.get(item.concept_id)
          if (!topicId) continue
          const list = itemsByTopic.get(topicId) ?? []
          if (list.length < PLACEMENT_ITEMS_PER_TOPIC) {
            list.push(item)
            itemsByTopic.set(topicId, list)
          }
        }

        // Build ordered question list (topic rank order)
        const questions: PlacementQuestion[] = []
        for (const topic of (topics ?? []) as PlacementTopic[]) {
          for (const item of itemsByTopic.get(topic.id) ?? []) {
            questions.push({ topic, item })
          }
        }

        // Fallback = first topic in the ladder (lowest rank)
        const firstTopic = (topics ?? [])[0] as PlacementTopic | undefined

        setState({
          questions,
          fallbackTopicId: firstTopic?.id ?? null,
          fallbackGrade:   firstTopic?.grade_equivalent ?? 1,
          loading: false,
          error: null,
        })
      } catch (err) {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : String(err)
        const isOffline = msg.includes('fetch') || msg.includes('network')
        setState(s => ({ ...s, loading: false, error: isOffline ? 'offline' : msg }))
      }
    }

    load()
    return () => { cancelled = true }
  }, [i18n.language])

  return state
}
