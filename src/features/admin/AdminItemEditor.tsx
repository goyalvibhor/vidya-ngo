import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../../lib/supabaseClient'

type ItemType = 'mcq' | 'numeric' | 'step'
type ItemRole = 'worked_example' | 'guided' | 'independent' | 'checktest'

interface McqAnswer { options: string[]; correct_index: number; hint?: string }
interface NumericAnswer { value: number; hint?: string }
interface StepAnswer { steps: Array<{ prompt: string; value: number; explanation?: string; hint?: string; audio_url?: string }> }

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

interface Props {
  item: Item | null
  conceptId: string
  onSave: () => void
  onCancel: () => void
}

const AUDIO_BUCKET = 'audio'
const MAX_AUDIO_BYTES = 2 * 1024 * 1024 // 2 MB

export default function AdminItemEditor({ item, conceptId, onSave, onCancel }: Props) {
  const { t } = useTranslation()
  const isNew = item === null

  const [type, setType]     = useState<ItemType>((item?.type as ItemType) ?? 'numeric')
  const [role, setRole]     = useState<ItemRole>((item?.role as ItemRole) ?? 'independent')
  const [prompt, setPrompt] = useState(item?.prompt ?? '')
  const [language, setLanguage] = useState(item?.language ?? 'en')
  const [audioUrl, setAudioUrl] = useState(item?.audio_url ?? '')

  // MCQ state
  const initMcq = (): McqAnswer => {
    if (item?.type === 'mcq' && item.answer) {
      const a = item.answer as McqAnswer
      return { options: a.options ?? ['', '', '', ''], correct_index: a.correct_index ?? 0, hint: a.hint }
    }
    return { options: ['', '', '', ''], correct_index: 0 }
  }
  const [mcq, setMcq] = useState<McqAnswer>(initMcq)

  // Numeric state
  const initNumeric = (): NumericAnswer => {
    if (item?.type === 'numeric' && item.answer) {
      const a = item.answer as NumericAnswer
      return { value: a.value ?? 0, hint: a.hint }
    }
    return { value: 0 }
  }
  const [numeric, setNumeric] = useState<NumericAnswer>(initNumeric)

  // Step state
  const initSteps = (): StepAnswer['steps'] => {
    if (item?.type === 'step' && item.answer) {
      const a = item.answer as StepAnswer
      return a.steps ?? [{ prompt: '', value: 0 }]
    }
    return [{ prompt: '', value: 0 }]
  }
  const [steps, setSteps] = useState(initSteps)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [audioFile, setAudioFile] = useState<File | null>(null)

  function buildAnswer(): unknown {
    if (type === 'mcq') return mcq
    if (type === 'numeric') return { value: numeric.value, ...(numeric.hint ? { hint: numeric.hint } : {}) }
    return { steps }
  }

  async function uploadAudio(): Promise<string | null> {
    if (!audioFile || !supabase) return audioUrl || null
    if (audioFile.size > MAX_AUDIO_BYTES) {
      setError(t('admin.audio_too_large'))
      return null
    }
    const path = `en/${conceptId}/${Date.now()}-${audioFile.name}`
    const { error: uploadErr } = await supabase.storage.from(AUDIO_BUCKET).upload(path, audioFile, { upsert: true })
    if (uploadErr) { setError(uploadErr.message); return null }
    const { data } = supabase.storage.from(AUDIO_BUCKET).getPublicUrl(path)
    return data.publicUrl
  }

  async function handleSave() {
    if (!supabase) return
    setSaving(true); setError(null)
    try {
      const resolvedAudioUrl = await uploadAudio()
      if (audioFile && resolvedAudioUrl === null) { setSaving(false); return }

      const row = {
        concept_id: conceptId,
        type,
        role,
        prompt,
        answer: buildAnswer(),
        language,
        audio_url: resolvedAudioUrl ?? (audioUrl || null),
      }

      if (isNew) {
        const { error: err } = await supabase.from('numeracy_items').insert({ id: crypto.randomUUID(), ...row })
        if (err) throw err
      } else {
        const { error: err } = await supabase.from('numeracy_items').update(row).eq('id', item!.id)
        if (err) throw err
      }
      onSave()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <button className="text-sm text-accent underline self-start min-h-touch px-1" onClick={onCancel}>
        ← {t('admin.cancel')}
      </button>
      <h3 className="text-lg font-strong text-primary">
        {isNew ? t('admin.add_item') : t('admin.edit_item')}
      </h3>

      {/* Type + Role */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-primary/50 block mb-1">{t('admin.item_type')}</label>
          <select
            className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-sm text-primary"
            value={type}
            onChange={e => setType(e.target.value as ItemType)}
          >
            <option value="mcq">MCQ</option>
            <option value="numeric">Numeric</option>
            <option value="step">Step</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-primary/50 block mb-1">{t('admin.item_role')}</label>
          <select
            className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-sm text-primary"
            value={role}
            onChange={e => setRole(e.target.value as ItemRole)}
          >
            <option value="worked_example">Worked Example</option>
            <option value="guided">Guided</option>
            <option value="independent">Independent</option>
            <option value="checktest">Check-test</option>
          </select>
        </div>
      </div>

      {/* Prompt */}
      <div>
        <label className="text-xs text-primary/50 block mb-1">{t('admin.prompt_label')}</label>
        <textarea
          className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent resize-none"
          rows={3}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder={t('admin.prompt_placeholder')}
        />
      </div>

      {/* Answer fields by type */}
      {type === 'mcq' && (
        <div className="space-y-2">
          <label className="text-xs text-primary/50 block">{t('admin.mcq_options')}</label>
          {mcq.options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name="correct"
                checked={mcq.correct_index === i}
                onChange={() => setMcq(p => ({ ...p, correct_index: i }))}
                className="accent-accent"
              />
              <input
                className="flex-1 border border-primary/20 rounded-lg px-2 py-1 text-sm text-primary focus:outline-none focus:border-accent"
                value={opt}
                onChange={e => {
                  const opts = [...mcq.options]; opts[i] = e.target.value
                  setMcq(p => ({ ...p, options: opts }))
                }}
                placeholder={`Option ${i + 1}`}
              />
            </div>
          ))}
          <input
            className="w-full border border-primary/20 rounded-lg px-2 py-1 text-sm text-primary/60 focus:outline-none focus:border-accent"
            value={mcq.hint ?? ''}
            onChange={e => setMcq(p => ({ ...p, hint: e.target.value || undefined }))}
            placeholder={t('admin.hint_placeholder')}
          />
        </div>
      )}

      {type === 'numeric' && (
        <div className="space-y-2">
          <label className="text-xs text-primary/50 block">{t('admin.correct_value')}</label>
          <input
            type="number"
            className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent"
            value={numeric.value}
            onChange={e => setNumeric(p => ({ ...p, value: parseFloat(e.target.value) || 0 }))}
          />
          <input
            className="w-full border border-primary/20 rounded-lg px-2 py-1 text-sm text-primary/60 focus:outline-none focus:border-accent"
            value={numeric.hint ?? ''}
            onChange={e => setNumeric(p => ({ ...p, hint: e.target.value || undefined }))}
            placeholder={t('admin.hint_placeholder')}
          />
        </div>
      )}

      {type === 'step' && (
        <div className="space-y-3">
          <label className="text-xs text-primary/50 block">{t('admin.steps')}</label>
          {steps.map((step, i) => (
            <div key={i} className="border border-primary/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-primary/50">Step {i + 1}</span>
                {steps.length > 1 && (
                  <button
                    className="text-xs text-red-600 min-h-touch px-2"
                    onClick={() => setSteps(s => s.filter((_, j) => j !== i))}
                  >
                    {t('admin.remove')}
                  </button>
                )}
              </div>
              <input
                className="w-full border border-primary/20 rounded-lg px-2 py-1 text-sm text-primary focus:outline-none focus:border-accent"
                value={step.prompt}
                onChange={e => setSteps(s => s.map((st, j) => j === i ? { ...st, prompt: e.target.value } : st))}
                placeholder={t('admin.step_prompt_placeholder')}
              />
              <input
                type="number"
                className="w-full border border-primary/20 rounded-lg px-2 py-1 text-sm text-primary focus:outline-none focus:border-accent"
                value={step.value}
                onChange={e => setSteps(s => s.map((st, j) => j === i ? { ...st, value: parseFloat(e.target.value) || 0 } : st))}
                placeholder={t('admin.step_value_placeholder')}
              />
              <input
                className="w-full border border-primary/20 rounded-lg px-2 py-1 text-xs text-primary/60 focus:outline-none focus:border-accent"
                value={step.explanation ?? ''}
                onChange={e => setSteps(s => s.map((st, j) => j === i ? { ...st, explanation: e.target.value || undefined } : st))}
                placeholder={t('admin.step_explanation_placeholder')}
              />
            </div>
          ))}
          <button
            className="text-sm text-accent underline min-h-touch"
            onClick={() => setSteps(s => [...s, { prompt: '', value: 0 }])}
          >
            + {t('admin.add_step')}
          </button>
        </div>
      )}

      {/* Language */}
      <div>
        <label className="text-xs text-primary/50 block mb-1">{t('admin.language')}</label>
        <select
          className="w-full border-2 border-primary/20 rounded-xl px-3 py-2 text-sm text-primary"
          value={language}
          onChange={e => setLanguage(e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </select>
      </div>

      {/* Audio upload */}
      <div className="space-y-2">
        <label className="text-xs text-primary/50 block">{t('admin.audio_label')}</label>
        {audioUrl && !audioFile && (
          <p className="text-xs text-primary/50 truncate">{t('admin.current_audio')}: {audioUrl}</p>
        )}
        <input
          type="file"
          accept=".mp3,audio/mpeg"
          className="text-sm text-primary"
          onChange={e => setAudioFile(e.target.files?.[0] ?? null)}
        />
        <p className="text-xs text-primary/40">{t('admin.audio_hint')}</p>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        className="min-h-touch w-full bg-accent text-white font-strong rounded-xl px-6 py-3 disabled:opacity-40 active:scale-95 transition-transform"
        onClick={handleSave}
        disabled={saving || !prompt.trim()}
      >
        {saving ? t('admin.saving') : t('admin.save_item')}
      </button>
    </div>
  )
}
