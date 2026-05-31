import React, { useEffect, useState } from 'react'
import { db, type ChildProfile } from '../../lib/db'
import ChildSetup from './components/ChildSetup'
import BatchChildSetup from './components/BatchChildSetup'
import LessonLoop from './components/LessonLoop'
import ErrorBoundary from '../../ui/ErrorBoundary'

const CURRENT_CHILD_KEY = 'vidya_current_child_id'

export default function LearnerView() {
  const [childId, setChildId] = useState<string | null>(
    () => localStorage.getItem(CURRENT_CHILD_KEY)
  )
  const [child, setChild] = useState<ChildProfile | null>(null)
  const [mode, setMode] = useState<'single' | 'batch'>('single')

  useEffect(() => {
    if (!childId) {
      setChild(null)
      return
    }
    db.child_profiles.get(childId).then(profile => {
      if (profile) {
        setChild(profile)
      } else {
        // Profile lost (e.g. DB cleared); reset
        localStorage.removeItem(CURRENT_CHILD_KEY)
        setChildId(null)
      }
    })
  }, [childId])

  const handleChildReady = (id: string) => {
    localStorage.setItem(CURRENT_CHILD_KEY, id)
    setChildId(id)
  }

  const handleSwitchChild = () => {
    localStorage.removeItem(CURRENT_CHILD_KEY)
    setChildId(null)
    setChild(null)
  }

  if (!child) {
    if (mode === 'batch') {
      return (
        <BatchChildSetup
          onDone={id => { setMode('single'); handleChildReady(id) }}
          onCancel={() => setMode('single')}
        />
      )
    }
    return <ChildSetup onChildReady={handleChildReady} onBatchMode={() => setMode('batch')} />
  }

  return (
    <ErrorBoundary key={childId}>
      <LessonLoop child={child} onSwitchChild={handleSwitchChild} />
    </ErrorBoundary>
  )
}
