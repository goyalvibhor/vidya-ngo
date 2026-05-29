import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db } from '../../../lib/db'

export default function SyncStatus() {
  const { t } = useTranslation()
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [queueCount, setQueueCount] = useState(0)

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

  if (!isOnline) {
    return (
      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
        {t('sync.offline')}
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
    <span className="text-xs bg-primary/5 text-primary/40 px-2 py-1 rounded-full">
      {t('sync.synced')}
    </span>
  )
}
