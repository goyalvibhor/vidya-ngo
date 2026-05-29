import React from 'react'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from './components/LanguageSwitcher'
import VolunteerGate from './features/auth/VolunteerGate'
import LearnerView from './features/learner'
import SyncStatus from './features/learner/components/SyncStatus'

export default function App() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-white text-primary">
      <header className="flex justify-between items-center p-4 border-b border-primary/10 sticky top-0 bg-white z-10">
        <h1 className="text-xl font-strong">{t('welcome')}</h1>
        <div className="flex items-center gap-3">
          <SyncStatus />
          <LanguageSwitcher />
        </div>
      </header>
      <main className="max-w-lg mx-auto p-4">
        <VolunteerGate>
          <LearnerView />
        </VolunteerGate>
      </main>
    </div>
  )
}
