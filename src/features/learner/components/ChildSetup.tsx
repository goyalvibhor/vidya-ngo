import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db } from '../../../lib/db'
import { LETTER_LEVEL_ID } from '../content/letter-level'

interface Props {
  onChildReady: (childId: string) => void
}

export default function ChildSetup({ onChildReady }: Props) {
  const { t } = useTranslation()
  const [name, setName] = useState('')

  const handleStart = async () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const id = crypto.randomUUID()
    await db.child_profiles.put({
      id,
      name: trimmed,
      current_level_id: LETTER_LEVEL_ID,
      created_at: Date.now(),
    })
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
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleStart()}
        autoFocus
      />
      <button
        className="min-h-touch min-w-touch bg-accent text-white text-xl font-strong rounded-xl px-8 py-4 disabled:opacity-40 active:scale-95 transition-transform"
        onClick={handleStart}
        disabled={!name.trim()}
      >
        {t('learner.child_setup.start_btn')}
      </button>
    </div>
  )
}
