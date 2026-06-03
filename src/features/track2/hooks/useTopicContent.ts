/**
 * Fetches and organises all content for one numeracy topic.
 *
 * Cache strategy (graceful-on-blip):
 *   1. Check sessionStorage cache first.  If a cached copy exists (same tab /
 *      same PWA session) serve it immediately — no network call needed.
 *   2. If no cache, fetch from Supabase and populate the cache.
 *   3. If fetch fails AND nothing is cached → return error:'offline' so
 *      NumeracyLoop can show the calm "need a connection to start" state.
 *
 * This means a child who started a concept can finish it even if the
 * connection drops, because the content is already cached in the session.
 */

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../../lib/supabaseClient'
import { getCachedContent, setCachedContent } from '../lib/sessionCache'
import type { NumeracyConcept, NumeracyItem, NumeracyTopic, TopicContent } from '../types'

interface State {
  data: TopicContent | null
  loading: boolean
  /** 'offline' | error message */
  error: string | null
}

export function useTopicContent(topicId: string): State {
  const { i18n } = useTranslation()
  const [state, setState] = useState<State>({ data: null, loading: true, error: null })

  useEffect(() => {
    let cancelled = false
    setState({ data: null, loading: true, error: null })

    async function load() {
      // ── 1. Session cache hit → serve immediately ───────────────────────
      const lang = i18n.language?.startsWith('hi') ? 'hi' : 'en'
      const cached = getCachedContent(topicId, lang)
      if (cached) {
        setState({ data: cached, loading: false, error: null })
        return
      }

      // ── 2. No cache → need the network ────────────────────────────────
      if (!supabase) {
        setState({ data: null, loading: false, error: 'offline' })
        return
      }

      try {
        // 1. Topic
        const { data: topic, error: topicErr } = await supabase
          .from('numeracy_topics')
          .select('*')
          .eq('id', topicId)
          .single()
        if (topicErr) throw topicErr

        // 2. Concepts (ordered by rank)
        const { data: concepts, error: conceptsErr } = await supabase
          .from('numeracy_concepts')
          .select('*')
          .eq('topic_id', topicId)
          .order('rank')
        if (conceptsErr) throw conceptsErr

        const conceptIds = (concepts ?? []).map((c: NumeracyConcept) => c.id)

        // 3. Items for the active language; fall back to 'en' if none exist
        let { data: items, error: itemsErr } = await supabase
          .from('numeracy_items')
          .select('*')
          .in('concept_id', conceptIds)
          .eq('language', lang)
        if (itemsErr) throw itemsErr

        if (!items || items.length === 0) {
          const { data: enItems, error: enErr } = await supabase
            .from('numeracy_items')
            .select('*')
            .in('concept_id', conceptIds)
            .eq('language', 'en')
          if (enErr) throw enErr
          items = enItems
        }

        if (cancelled) return

        // 4. Organise: split checktest items out; group rest by concept
        const itemsByConcept = new Map<string, NumeracyItem[]>()
        const checktestItems: NumeracyItem[] = []

        for (const raw of items ?? []) {
          const item = raw as NumeracyItem
          if (item.role === 'checktest') {
            checktestItems.push(item)
          } else {
            const list = itemsByConcept.get(item.concept_id) ?? []
            list.push(item)
            itemsByConcept.set(item.concept_id, list)
          }
        }

        const data: TopicContent = {
          topic: topic as NumeracyTopic,
          concepts: (concepts ?? []) as NumeracyConcept[],
          itemsByConcept,
          checktestItems,
        }

        // 5. Populate session cache so a connection blip won't re-fetch
        setCachedContent(topicId, lang, data)

        setState({ data, loading: false, error: null })
      } catch (err) {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : String(err)
        // Treat network / fetch errors as offline
        const isOffline = msg.includes('fetch') || msg.includes('network') || msg.includes('Failed')
        setState({ data: null, loading: false, error: isOffline ? 'offline' : msg })
      }
    }

    load()
    return () => { cancelled = true }
    // Re-fetch when topic or language changes
  }, [topicId, i18n.language])

  return state
}
