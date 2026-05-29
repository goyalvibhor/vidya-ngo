import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './i18n'
import { initReadingBundleUpdates } from './features/learner/content/bundleManager'
import { seedReferenceData } from './lib/seed'
import { initSync } from './lib/sync'

// Seed reference data into Dexie on first load (idempotent), then start sync.
// These run before render so the DB is ready; both are non-blocking.
seedReferenceData().then(() => {
  initReadingBundleUpdates()
  initSync()
})

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
