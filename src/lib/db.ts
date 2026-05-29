import Dexie, { Table } from 'dexie'

export interface ReferenceSubject { id: string; name: string }
export interface Region { id: string; name: string; state: string | null }
export interface Site { id: string; region_id: string; name: string; lat: number | null; lng: number | null }
export interface Level { id: string; subject_id: string; name: string; rank: number }
export interface Lesson { id: string; level_id: string; subject_id: string; title: string; order_index: number; language: string }
export interface ContentAsset { id: string; lesson_id: string; type: string; url: string; size_kb: number | null }
export interface ActivityRow { id: string; type: string; payload: any; client_ts: number }
export interface SyncQueueRow { id: string; table: string; row_id: string; client_ts: number }
export interface ContentBundleRow {
  id: string
  level_id: string
  language: string
  version: number
  payload: any
  downloaded_at: number
  pending_payload: any | null
  pending_version: number | null
}

export interface ChildProfile {
  id: string
  server_user_id: string | null
  name: string
  current_level_id: string | null
  consent: boolean
  created_at: number
  synced_at: number | null
}

export interface ProgressRow {
  id: string
  child_id: string
  lesson_id: string
  status: 'not_started' | 'in_progress' | 'completed'
  score: number | null
  client_ts: number
  synced_at: number | null
}

export interface EnrollmentRow {
  id: string
  child_id: string
  level_id: string
  enrolled_at: string
  client_ts: number
  synced_at: number | null
}

export interface AssessmentRow {
  id: string
  child_id: string
  level_id: string
  kind: 'baseline' | 'endline' | 'periodic'
  taken_at: string
  client_ts: number
  synced_at: number | null
}

export interface SessionRow {
  id: string
  run_by: string | null
  site_id: string | null
  session_date: string
  client_ts: number
  synced_at: number | null
}

export interface AttendanceRow {
  id: string
  session_id: string
  child_id: string
  present: boolean
  client_ts: number
  synced_at: number | null
}

class VidyaDB extends Dexie {
  regions!: Table<Region, string>
  sites!: Table<Site, string>
  reference_subjects!: Table<ReferenceSubject, string>
  levels!: Table<Level, string>
  lessons!: Table<Lesson, string>
  content_assets!: Table<ContentAsset, string>
  content_bundles!: Table<ContentBundleRow, string>
  activity!: Table<ActivityRow, string>
  sync_queue!: Table<SyncQueueRow, string>
  child_profiles!: Table<ChildProfile, string>
  assessments!: Table<AssessmentRow, string>
  enrollments!: Table<EnrollmentRow, string>
  progress!: Table<ProgressRow, string>
  sessions!: Table<SessionRow, string>
  attendance!: Table<AttendanceRow, string>

  constructor() {
    super('vidya-db')
    this.version(1).stores({
      reference_subjects: 'id, name',
      levels: 'id, subject_id, rank',
      lessons: 'id, level_id, subject_id, language',
      activity: 'id, type, client_ts',
      sync_queue: 'id, table, row_id, client_ts'
    })
    this.version(2).stores({
      reference_subjects: 'id, name',
      levels: 'id, subject_id, rank',
      lessons: 'id, level_id, subject_id, language',
      activity: 'id, type, client_ts',
      sync_queue: 'id, table, row_id, client_ts',
      child_profiles: 'id, created_at',
      progress: 'id, child_id, lesson_id, client_ts'
    })
    this.version(3).stores({
      reference_subjects: 'id, name',
      levels: 'id, subject_id, rank',
      lessons: 'id, level_id, subject_id, language',
      activity: 'id, type, client_ts',
      sync_queue: 'id, table, row_id, client_ts',
      child_profiles: 'id, created_at',
      progress: 'id, child_id, lesson_id, [child_id+lesson_id], client_ts'
    })
    this.version(4).stores({
      reference_subjects: 'id, name',
      levels: 'id, subject_id, rank',
      lessons: 'id, level_id, subject_id, language',
      activity: 'id, type, client_ts',
      sync_queue: 'id, table, row_id, client_ts',
      child_profiles: 'id, server_user_id, consent, created_at',
      progress: 'id, child_id, lesson_id, [child_id+lesson_id], client_ts'
    }).upgrade(async tx => {
      await tx.table('child_profiles').toCollection().modify(child => {
        child.server_user_id ??= null
        child.consent ??= false
        child.synced_at ??= null
      })
    })
    this.version(5).stores({
      regions: 'id, name',
      sites: 'id, region_id, name',
      reference_subjects: 'id, name',
      levels: 'id, subject_id, rank',
      lessons: 'id, level_id, subject_id, language',
      content_assets: 'id, lesson_id, type',
      activity: 'id, type, client_ts',
      sync_queue: 'id, table, row_id, client_ts',
      child_profiles: 'id, server_user_id, consent, created_at',
      assessments: 'id, child_id, level_id, kind, client_ts',
      enrollments: 'id, child_id, level_id, client_ts',
      progress: 'id, child_id, lesson_id, [child_id+lesson_id], client_ts',
      sessions: 'id, run_by, site_id, session_date, client_ts',
      attendance: 'id, session_id, child_id, client_ts'
    })
    this.version(6).stores({
      regions: 'id, name',
      sites: 'id, region_id, name',
      reference_subjects: 'id, name',
      levels: 'id, subject_id, rank',
      lessons: 'id, level_id, subject_id, language',
      content_assets: 'id, lesson_id, type',
      content_bundles: 'id, level_id, language, version',
      activity: 'id, type, client_ts',
      sync_queue: 'id, table, row_id, client_ts',
      child_profiles: 'id, server_user_id, consent, created_at',
      assessments: 'id, child_id, level_id, kind, client_ts',
      enrollments: 'id, child_id, level_id, client_ts',
      progress: 'id, child_id, lesson_id, [child_id+lesson_id], client_ts',
      sessions: 'id, run_by, site_id, session_date, client_ts',
      attendance: 'id, session_id, child_id, client_ts'
    })
  }
}

export const db = new VidyaDB()
