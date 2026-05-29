import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db } from '../../../lib/db'
import { getLastSyncError, SYNC_STATUS_EVENT } from '../../../lib/sync'

export default function SyncStatus() {
  const { t } = useTranslation()
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [queueCount, setQueueCount] = useState(0)
  const [lastError, setLastError] = useState<string | null>(() => getLastSyncError())

  useEffect(() => {
    const goOnline = () => setIsOnline(true)
    const goOffline = () => setIsOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  useEffect(() => {
    const refresh = async () => setQueueCount(await db.sync_queue.count())
    refresh()
    const id = setInterval(refresh, 3000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const refreshError = () => setLastError(getLastSyncError())
    window.addEventListener(SYNC_STATUS_EVENT, refreshError)
    return () => window.removeEventListener(SYNC_STATUS_EVENT, refreshError)
  }, [])

  if (!isOnline) {
    return (
      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
        {t('sync.offline')}
      </span>
    )
  }
  if (lastError) {
    return (
      <span
        className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded-full"
        title={lastError}
      >
        {t('sync.failed')}
      </span>
    )
  }
  if (queueCount > 0) {
    return (
      <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full">
        {t('sync.pending', { count: queueCount })}
      </span>
    )
  }
  return (
    <span className="text-xs bg-primary/5 text-primary/60 px-2 py-1 rounded-full">
      {t('sync.synced')}
    </span>
  )
}
