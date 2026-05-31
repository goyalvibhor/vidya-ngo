/**
 * BatchChildSetup — fast first-day onboarding.
 *
 * A volunteer types or pastes multiple names (one per line) and adds them
 * all at once. All children get Beginner level and a single shared consent
 * acknowledgement. Designed for the "quick add 12 children before the
 * session starts" use-case from the pilot.
 */
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db } from '../../../lib/db'
import { pushSync } from '../../../lib/sync'
import { DEFAULT_READING_LEVEL_ID } from '../content/reading-bundles'

interface Props {
  onDone: (firstChildId: string) => void
  onCancel: () => void
}

export default function BatchChildSetup({ onDone, onCancel }: Props) {
  const { t } = useTranslation()
  const [rawNames, setRawNames] = useState('')
  const [consent, setConsent] = useState(false)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)

  // Parse the textarea: split on newlines, commas, semicolons; dedupe; trim.
  const parsedNames = Array.from(
    new Set(
      rawNames
        .split(/[\n,;]+/)
        .map(n => n.trim())
        .filter(n => n.length > 0)
    )
  )

  const canSave = parsedNames.length > 0 && consent

  const handleSave = async () => {
    setTouched(true)
    if (!canSave) return
    setSaving(true)

    const now = Date.now()
    let firstId: string | null = null

    for (let i = 0; i < parsedNames.length; i++) {
      const id = crypto.randomUUID()
      if (i === 0) firstId = id

      await db.child_profiles.put({
        id,
        server_user_id: null,
        name: parsedNames[i],
        current_level_id: DEFAULT_READING_LEVEL_ID,
        consent: true,
        created_at: now + i,
        synced_at: null,
      })
      await db.sync_queue.put({
        id: `child_profiles:${id}`,
        table: 'child_profiles',
        row_id: id,
        client_ts: now + i,
      })

      const enrollmentId = crypto.randomUUID()
      await db.enrollments.put({
        id: enrollmentId,
        child_id: id,
        level_id: DEFAULT_READING_LEVEL_ID,
        enrolled_at: new Date().toISOString().slice(0, 10),
        client_ts: now + i + 0.5,
        synced_at: null,
      })
      await db.sync_queue.put({
        id: `enrollments:${enrollmentId}`,
        table: 'enrollments',
        row_id: enrollmentId,
        client_ts: now + i + 0.5,
      })
    }

    pushSync()
    if (firstId) onDone(firstId)
  }

  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-strong text-primary">
          {t('learner.batch_setup.heading')}
        </h2>
        <button
          className="text-sm text-accent underline min-h-touch px-2"
          onClick={onCancel}
        >
          {t('learner.batch_setup.cancel')}
        </button>
      </div>

      <p className="text-sm text-primary/60">
        {t('learner.batch_setup.instructions')}
      </p>

      <textarea
        className="w-full border-2 border-primary rounded-xl px-4 py-3 text-lg text-primary focus:outline-none focus:border-accent resize-none"
        rows={6}
        placeholder={t('learner.batch_setup.placeholder')}
        value={rawNames}
        onChange={e => setRawNames(e.target.value)}
        autoFocus
        aria-label={t('learner.batch_setup.placeholder')}
      />

      {/* Live name preview */}
      {parsedNames.length > 0 && (
        <div className="bg-primary/5 rounded-xl p-3">
          <p className="text-xs text-primary/50 uppercase tracking-wide mb-2">
            {t('learner.batch_setup.preview', { count: parsedNames.length })}
          </p>
          <div className="flex flex-wrap gap-2">
            {parsedNames.map(name => (
              <span key={name} className="text-sm bg-accent/10 text-accent rounded-full px-3 py-1">
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      {touched && parsedNames.length === 0 && (
        <p role="alert" className="text-sm text-red-600 -mt-3">
          {t('learner.batch_setup.names_required')}
        </p>
      )}

      <label className="flex items-start gap-3 text-sm text-primary/70">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 accent-accent shrink-0"
          checked={consent}
          onChange={e => setConsent(e.target.checked)}
        />
        <span>{t('learner.child_setup.consent_label')}</span>
      </label>

      <button
        className="min-h-touch w-full bg-accent text-white text-xl font-strong rounded-xl px-8 py-4 disabled:opacity-40 active:scale-95 transition-transform"
        onClick={handleSave}
        disabled={!canSave || saving}
      >
        {saving
          ? t('learner.batch_setup.saving')
          : t('learner.batch_setup.save_btn', { count: parsedNames.length })}
      </button>
    </div>
  )
}
