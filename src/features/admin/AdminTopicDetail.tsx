import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../lib/supabaseClient'
import AdminItemEditor from './AdminItemEditor'

interface Concept {
  id: string
  topic_id: string
  name: string
  rank: number
}

interface Item {
  id: string
  concept_id: string
  type: string
  role: string
  prompt: string
  answer: unknown
  language: string
  audio_url: string | null
}

interface TopicMeta {
  id: string
  rank: number
  name: string
  grade_equivalent: number
  outcome_ref: string
}

interface Props {
  topicId: string
  onBack: () => void
}

export default function AdminTopicDetail({ topicId, onBack }: Props) {
  const { t } = useTranslation()
  const [topic, setTopic] = useState<TopicMeta | null>(null)
  const [concepts, setConcepts] = useState<Concept[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null | 'new'>(null)
  const [editingConceptId, setEditingConceptId] = useState<string | null>(null)
  const [topicName, setTopicName] = useState('')
  const [topicOutcome, setTopicOutcome] = useState('')
  const [editingConcept, setEditingConcept] = useState<Concept | null>(null)
  const [conceptName, setConceptName] = useState('')

  useEffect(() => { void load() }, [topicId])

  async function load() {
    setLoading(true)
    if (!supabase) { setLoading(false); return }
    const [topicRes, conceptsRes, itemsRes] = await Promise.all([
      supabase.from('numeracy_topics').select('id, rank, name, grade_equivalent, outcome_ref').eq('id', topicId).single(),
      supabase.from('numeracy_concepts').select('id, topic_id, name, rank').eq('topic_id', topicId).order('rank'),
      supabase.from('numeracy_items').select('id, concept_id, type, role, prompt, answer, language, audio_url')
        .in('concept_id', (await supabase.from('numeracy_concepts').select('id').eq('topic_id', topicId)).data?.map((c: { id: string }) => c.id) ?? []),
    ])
    const t = topicRes.data as TopicMeta
    setTopic(t)
    setTopicName(t.name)
    setTopicOutcome(t.outcome_ref)
    setConcepts(conceptsRes.data ?? [])
    setItems(itemsRes.data ?? [])
    setLoading(false)
  }

  async function saveTopic() {
    if (!supabase || !topic) return
    setSaving(true)
    await supabase.from('numeracy_topics').update({ name: topicName, outcome_ref: topicOutcome }).eq('id', topic.id)
    setSaving(false)
  }

  async function saveConcept() {
    if (!supabase || !editingConcept) return
    setSaving(true)
    await supabase.from('numeracy_concepts').update({ name: conceptName }).eq('id', editingConcept.id)
    setEditingConcept(null)
    setSaving(false)
    void load()
  }

  async function deleteConcept(conceptId: string) {
    if (!supabase) return
    if (!window.confirm(t('admin.confirm_delete_concept'))) return
    await supabase.from('numeracy_concepts').delete().eq('id', conceptId)
    void load()
  }

  async function deleteItem(itemId: string) {
    if (!supabase) return
    if (!window.confirm(t('admin.confirm_delete_item'))) return
    await supabase.from('numeracy_items').delete().eq('id', itemId)
    void load()
  }

  if (editingItem !== null) {
    return (
      <AdminItemEditor
        item={editingItem === 'new' ? null : editingItem}
        conceptId={editingConceptId!}
        onSave={() => { setEditingItem(null); void load() }}
        onCancel={() => setEditingItem(null)}
      />
    )
  }

  if (loading || !topic) {
    return <div className="p-4 text-primary/50 animate-pulse">{t('track2.loop.loading')}</div>
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Back */}
      <button className="text-sm text-accent underline self-start min-h-touch px-1" onClick={onBack}>
        ← {t('admin.back_to_topics')}
      </button>

      {/* Topic meta editor */}
      <div className="border border-primary/10 rounded-xl p-4 space-y-3">
        <p className="text-xs font-strong text-primary/50 uppercase tracking-wide">{t('admin.topic_meta')}</p>
        <div className="space-y-2">
          <input
            className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent"
            value={topicName}
            onChange={e => setTopicName(e.target.value)}
            placeholder={t('admin.topic_name_placeholder')}
          />
          <textarea
            className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-xs text-primary focus:outline-none focus:border-accent resize-none"
            rows={2}
            value={topicOutcome}
            onChange={e => setTopicOutcome(e.target.value)}
            placeholder={t('admin.outcome_ref_placeholder')}
          />
          <button
            className="min-h-touch bg-accent text-white text-sm font-strong rounded-xl px-4 py-2 disabled:opacity-40"
            onClick={saveTopic}
            disabled={saving}
          >
            {saving ? t('admin.saving') : t('admin.save_topic')}
          </button>
        </div>
      </div>

      {/* Concepts and items */}
      {concepts.map(concept => {
        const conceptItems = items.filter(i => i.concept_id === concept.id)
        const isEditing = editingConcept?.id === concept.id

        return (
          <div key={concept.id} className="border border-primary/10 rounded-xl overflow-hidden">
            {/* Concept header */}
            <div className="bg-primary/5 px-4 py-2 flex items-center gap-2">
              {isEditing ? (
                <>
                  <input
                    className="flex-1 border border-primary/20 rounded-lg px-2 py-1 text-sm text-primary focus:outline-none focus:border-accent"
                    value={conceptName}
                    onChange={e => setConceptName(e.target.value)}
                    autoFocus
                  />
                  <button className="text-xs text-accent font-strong px-2 min-h-touch" onClick={saveConcept} disabled={saving}>{t('admin.save')}</button>
                  <button className="text-xs text-primary/50 px-2 min-h-touch" onClick={() => setEditingConcept(null)}>{t('admin.cancel')}</button>
                </>
              ) : (
                <>
                  <span className="flex-1 font-strong text-sm text-primary">{concept.name}</span>
                  <button className="text-xs text-accent px-2 min-h-touch" onClick={() => { setEditingConcept(concept); setConceptName(concept.name) }}>{t('admin.edit')}</button>
                  <button className="text-xs text-red-600 px-2 min-h-touch" onClick={() => deleteConcept(concept.id)}>{t('admin.delete')}</button>
                </>
              )}
            </div>

            {/* Items */}
            <div className="divide-y divide-primary/5">
              {conceptItems.map(item => (
                <div key={item.id} className="px-4 py-2 flex items-start gap-2 text-sm">
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-accent font-strong mr-2">{item.role} · {item.type}</span>
                    <span className="text-primary/70 truncate">{item.prompt}</span>
                  </div>
                  <button className="text-xs text-accent shrink-0 min-h-touch px-1" onClick={() => { setEditingConceptId(concept.id); setEditingItem(item) }}>{t('admin.edit')}</button>
                  <button className="text-xs text-red-600 shrink-0 min-h-touch px-1" onClick={() => deleteItem(item.id)}>{t('admin.delete')}</button>
                </div>
              ))}
            </div>

            {/* Add item button */}
            <div className="px-4 py-2">
              <button
                className="text-sm text-accent underline min-h-touch"
                onClick={() => { setEditingConceptId(concept.id); setEditingItem('new') }}
              >
                + {t('admin.add_item')}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
