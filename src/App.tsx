import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from './components/LanguageSwitcher'
import VolunteerGate from './features/auth/VolunteerGate'
import LearnerView from './features/learner'
import AssessmentView from './features/assessment/AssessmentView'
import VolunteerView from './features/volunteer/VolunteerView'
import SyncStatus from './features/learner/components/SyncStatus'
import NumeracyTrack from './features/track2/NumeracyTrack'
import AdminGate from './features/admin/AdminGate'
import AdminTopicsView from './features/admin/AdminTopicsView'
import AdminUsageView from './features/admin/AdminUsageView'
import { db, type ChildProfile } from './lib/db'

const CURRENT_CHILD_KEY = 'vidya_current_child_id'

type Tab = 'learn' | 'numeracy' | 'assess' | 'sessions' | 'admin'

function AdminPanel() {
  const { t } = useTranslation()
  const [adminView, setAdminView] = React.useState<'topics' | 'usage'>('topics')
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['topics', 'usage'] as const).map(v => (
          <button
            key={v}
            className={`min-h-touch px-4 py-2 rounded-xl text-sm font-strong transition-colors ${
              adminView === v ? 'bg-accent text-white' : 'bg-primary/5 text-primary'
            }`}
            onClick={() => setAdminView(v)}
          >
            {v === 'topics' ? t('admin.topics_heading') : t('admin.usage_heading')}
          </button>
        ))}
      </div>
      {adminView === 'topics' ? <AdminTopicsView /> : <AdminUsageView />}
    </div>
  )
}

export default function App() {
  const { t, i18n } = useTranslation()
  const [tab, setTab] = useState<Tab>('learn')
  const [currentChild, setCurrentChild] = useState<ChildProfile | null>(null)

  // Keep <html lang> in sync with the active language for screen readers.
  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  // Track the currently active child so the Numeracy tab can use it.
  useEffect(() => {
    const id = localStorage.getItem(CURRENT_CHILD_KEY)
    if (!id) { setCurrentChild(null); return }
    db.child_profiles.get(id).then(p => setCurrentChild(p ?? null))
  }, [tab])

  return (
    <div className="min-h-screen bg-white text-primary">
      <header className="flex justify-between items-center p-4 border-b border-primary/10 sticky top-0 bg-white z-10">
        <h1 className="text-xl font-strong">{t('welcome')}</h1>
        <div className="flex items-center gap-3">
          <SyncStatus />
          <LanguageSwitcher />
        </div>
      </header>

      {/* Bottom padding makes room for the fixed tab bar */}
      <main className="max-w-lg mx-auto p-4 pb-24">
        {/* Learn is always available — children do lessons offline on a shared
            device with no volunteer signed in. Only volunteer/admin tools sit
            behind authentication. */}
        {tab === 'learn' && <LearnerView />}

        {tab === 'numeracy' && (
          currentChild
            ? <NumeracyTrack child={currentChild} />
            : <LearnerView />
        )}

        {(tab === 'assess' || tab === 'sessions') && (
          <VolunteerGate>
            {tab === 'assess' && <AssessmentView />}
            {tab === 'sessions' && <VolunteerView />}
          </VolunteerGate>
        )}

        {tab === 'admin' && (
          <AdminGate>
            <AdminPanel />
          </AdminGate>
        )}

        <nav
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-primary/10 flex z-10"
          aria-label={t('nav.label')}
        >
          {(['learn', 'numeracy', 'assess', 'sessions', 'admin'] as const).map(tabName => (
            <button
              key={tabName}
              className={`flex-1 min-h-touch flex flex-col items-center justify-center gap-1 py-2 text-xs transition-colors ${
                tab === tabName
                  ? 'text-accent font-strong border-t-2 border-accent -mt-px'
                  : 'text-primary/60'
              }`}
              onClick={() => setTab(tabName)}
              aria-current={tab === tabName ? 'page' : undefined}
            >
              {t(`nav.${tabName}`)}
            </button>
          ))}
        </nav>
      </main>
    </div>
  )
}
