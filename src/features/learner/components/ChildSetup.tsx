import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db } from '../../../lib/db'
import { pushSync } from '../../../lib/sync'
import { DEFAULT_READING_LEVEL_ID } from '../content/reading-bundles'

interface Props {
  onChildReady: (childId: string) => void
  onBatchMode?: () => void
}

export default function ChildSetup({ onChildReady, onBatchMode }: Props) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [consent, setConsent] = useState(false)
  const [touched, setTouched] = useState(false)

  const handleStart = async () => {
    setTouched(true)
    const trimmed = name.trim()
    if (!trimmed || !consent) return

    const id = crypto.randomUUID()
    const now = Date.now()

    await db.child_profiles.put({
      id,
      server_user_id: null,
      name: trimmed,
      current_level_id: DEFAULT_READING_LEVEL_ID,
      consent,
      created_at: now,
      synced_at: null,
    })

    await db.sync_queue.put({
      id: `child_profiles:${id}`,
      table: 'child_profiles',
      row_id: id,
      client_ts: now,
    })

    // Create initial enrollment at Beginner level so the lesson loop
    // always resolves level from enrollments, not just the child profile.
    const enrollmentId = crypto.randomUUID()
    await db.enrollments.put({
      id: enrollmentId,
      child_id: id,
      level_id: DEFAULT_READING_LEVEL_ID,
      enrolled_at: new Date().toISOString().slice(0, 10),
      client_ts: now + 1,
      synced_at: null,
    })

    await db.sync_queue.put({
      id: `enrollments:${enrollmentId}`,
      table: 'enrollments',
      row_id: enrollmentId,
      client_ts: now + 1,
    })

    pushSync()
    onChildReady(id)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-4">
      <h2 className="text-2xl font-strong text-primary text-center">
        {t('learner.child_setup.heading')}
      </h2>
      <input
        type="text"
        className="w-full max-w-xs border-2 border-primary rounded-xl px-4 py-3 text-xl text-primary focus:outline-none focus:border-accent"
        placeholder={t('learner.child_setup.name_placeholder')}
        aria-label={t('learner.child_setup.name_placeholder')}
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleStart()}
        autoFocus
      />
      {touched && !name.trim() && (
        <p role="alert" className="text-sm text-red-600 -mt-3 w-full max-w-xs">
          {t('learner.child_setup.name_required')}
        </p>
      )}
      <label className="flex max-w-xs items-start gap-3 text-sm text-primary/70">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 accent-accent"
          checked={consent}
          onChange={e => setConsent(e.target.checked)}
        />
        <span>{t('learner.child_setup.consent_label')}</span>
      </label>
      <button
        className="min-h-touch min-w-touch bg-accent text-white text-xl font-strong rounded-xl px-8 py-4 disabled:opacity-40 active:scale-95 transition-transform"
        onClick={handleStart}
        disabled={!name.trim() || !consent}
      >
        {t('learner.child_setup.start_btn')}
      </button>

      {onBatchMode && (
        <button
          className="text-sm text-accent underline min-h-touch px-2"
          onClick={onBatchMode}
        >
          {t('learner.child_setup.add_multiple')}
        </button>
      )}
    </div>
  )
}
