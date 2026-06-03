import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db, type ChildProfile, type Level } from '../../lib/db'
import { pushSync } from '../../lib/sync'
import ChildProgressView from './components/ChildProgressView'

interface ChildWithLevel {
  profile: ChildProfile
  levelId: string | null
  level: Level | null
}

interface LevelGroupUI {
  levelId: string | null
  level: Level | null
  children: ChildWithLevel[]
}

interface AttendanceState {
  group: LevelGroupUI
  presentIds: Set<string>
  saved: boolean
}

export default function VolunteerView() {
  const { t } = useTranslation()
  const [groups, setGroups] = useState<LevelGroupUI[]>([])
  const [loading, setLoading] = useState(true)
  const [attendance, setAttendance] = useState<AttendanceState | null>(null)
  const [progressChild, setProgressChild] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    loadGroups()
  }, [])

  async function loadGroups() {
    setLoading(true)
    const [allChildren, allLevels] = await Promise.all([
      db.child_profiles.toArray(),
      db.levels.toArray(),
    ])
    const levelById = new Map(allLevels.map(l => [l.id, l]))

    const childrenWithLevels: ChildWithLevel[] = await Promise.all(
      allChildren.map(async profile => {
        const enrollments = await db.enrollments
          .where('child_id').equals(profile.id)
          .sortBy('client_ts')
        const latestLevelId =
          enrollments[enrollments.length - 1]?.level_id ?? profile.current_level_id ?? null
        const level = latestLevelId ? levelById.get(latestLevelId) ?? null : null
        return { profile, levelId: latestLevelId, level }
      })
    )

    // Group by level, sort ascending by rank (unplaced last)
    const groupMap = new Map<string | null, ChildWithLevel[]>()
    for (const cwl of childrenWithLevels) {
      const key = cwl.levelId
      if (!groupMap.has(key)) groupMap.set(key, [])
      groupMap.get(key)!.push(cwl)
    }

    const sorted = Array.from(groupMap.entries())
      .map(([levelId, children]) => ({
        levelId,
        level: levelId ? levelById.get(levelId) ?? null : null,
        children,
      }))
      .sort((a, b) => {
        if (a.level === null) return 1
        if (b.level === null) return -1
        return a.level.rank - b.level.rank
      })

    setGroups(sorted)
    setLoading(false)
  }

  const handleStartSession = (group: LevelGroupUI) => {
    setAttendance({
      group,
      presentIds: new Set(group.children.map(c => c.profile.id)),
      saved: false,
    })
  }

  const togglePresence = (childId: string) => {
    setAttendance(prev => {
      if (!prev) return prev
      const next = new Set(prev.presentIds)
      if (next.has(childId)) next.delete(childId)
      else next.add(childId)
      return { ...prev, presentIds: next }
    })
  }

  const handleSaveAttendance = async () => {
    if (!attendance) return
    const now = Date.now()
    const today = new Date().toISOString().slice(0, 10)

    const sessionId = crypto.randomUUID()
    await db.sessions.put({
      id: sessionId,
      run_by: null,    // filled in by sync engine from volunteer context
      site_id: null,   // filled in by sync engine from volunteer context
      session_date: today,
      client_ts: now,
      synced_at: null,
    })
    await db.sync_queue.put({ id: `sessions:${sessionId}`, table: 'sessions', row_id: sessionId, client_ts: now })

    let offset = 1
    for (const { profile } of attendance.group.children) {
      const attendanceId = crypto.randomUUID()
      await db.attendance.put({
        id: attendanceId,
        session_id: sessionId,
        child_id: profile.id,
        present: attendance.presentIds.has(profile.id),
        client_ts: now + offset,
        synced_at: null,
      })
      await db.sync_queue.put({
        id: `attendance:${attendanceId}`,
        table: 'attendance',
        row_id: attendanceId,
        client_ts: now + offset,
      })
      offset++
    }

    pushSync()
    setAttendance(prev => prev ? { ...prev, saved: true } : null)
  }

  if (progressChild) {
    return (
      <ChildProgressView
        childId={progressChild.id}
        childName={progressChild.name}
        onBack={() => setProgressChild(null)}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-primary/30">
        ...
      </div>
    )
  }

  if (attendance) {
    const levelKey = attendance.group.level?.name.toLowerCase() ?? null
    const suggestedKey = levelKey ? `volunteer.activities.${levelKey}` : null
    return (
      <div className="flex flex-col gap-4">
        <button
          className="text-sm text-accent underline self-start min-h-touch px-1"
          onClick={() => setAttendance(null)}
        >
          {t('volunteer.back_to_groups')}
        </button>
        <div className="bg-primary/5 rounded-xl p-3">
          <p className="font-strong text-primary">
            {attendance.group.level ? t(`levels.${levelKey}`) : t('volunteer.unplaced')}
          </p>
          {suggestedKey && (
            <p className="text-sm text-primary/60 mt-1">
              <span className="font-strong">{t('volunteer.suggested')}</span> {t(suggestedKey)}
            </p>
          )}
        </div>

        {attendance.group.children.map(({ profile }) => {
          const present = attendance.presentIds.has(profile.id)
          return (
            <button
              key={profile.id}
              className={`min-h-touch w-full flex justify-between items-center px-4 py-3 rounded-xl border-2 active:scale-95 transition-transform ${
                present ? 'border-accent bg-accent/5 text-primary' : 'border-primary/20 bg-white text-primary/60'
              }`}
              onClick={() => togglePresence(profile.id)}
              aria-pressed={present}
            >
              <span className="font-strong">{profile.name}</span>
              <span className={`text-sm ${present ? 'text-accent' : 'text-primary/60'}`}>
                {present ? t('volunteer.present') : t('volunteer.absent')}
              </span>
            </button>
          )
        })}

        {attendance.saved ? (
          <p className="text-center text-accent font-strong py-2">{t('volunteer.attendance_saved')}</p>
        ) : (
          <button
            className="min-h-touch w-full bg-accent text-white text-lg font-strong rounded-xl px-6 py-3 active:scale-95 transition-transform"
            onClick={handleSaveAttendance}
          >
            {t('volunteer.save_attendance')}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-strong text-primary">{t('volunteer.groups_heading')}</h2>
      {groups.length === 0 && (
        <p className="text-primary/60 text-sm py-8 text-center">{t('volunteer.no_children')}</p>
      )}
      {groups.map(group => {
        const levelKey = group.level?.name.toLowerCase() ?? null
        return (
          <div key={group.levelId ?? 'unplaced'} className="border border-primary/10 rounded-xl overflow-hidden">
            <div className="bg-primary/5 px-4 py-3 flex justify-between items-center">
              <div>
                <p className="font-strong text-primary">
                  {group.level ? t(`levels.${levelKey}`) : t('volunteer.unplaced')}
                </p>
                <p className="text-sm text-primary/60">
                  {t('volunteer.children_count', { count: group.children.length })}
                </p>
              </div>
              <button
                className="min-h-touch bg-accent text-white text-sm font-strong rounded-xl px-4 py-2 active:scale-95 transition-transform"
                onClick={() => handleStartSession(group)}
              >
                {t('volunteer.start_session')}
              </button>
            </div>
            <div className="px-4 py-2 flex flex-wrap gap-2">
              {group.children.map(({ profile }) => (
                <button
                  key={profile.id}
                  className="text-sm bg-primary/5 text-primary rounded-full px-3 py-1 min-h-touch flex items-center gap-1 active:bg-primary/10 transition-colors"
                  onClick={() => setProgressChild({ id: profile.id, name: profile.name })}
                  aria-label={t('volunteer.progress.view_progress_for', { name: profile.name })}
                >
                  {profile.name}
                  <span className="text-accent text-xs" aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
