import Dexie, { Table } from 'dexie'

export interface ReferenceSubject { id: string; name: string }
export interface Level { id: string; subject_id: string; name: string; rank: number }
export interface Lesson { id: string; level_id: string; subject_id: string; title: string; order_index: number; language: string }
export interface ActivityRow { id: string; type: string; payload: any; client_ts: number }
export interface SyncQueueRow { id: string; table: string; row_id: string; client_ts: number }

export interface ChildProfile {
  id: string
  name: string
  current_level_id: string | null
  created_at: number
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

class VidyaDB extends Dexie {
  reference_subjects!: Table<ReferenceSubject, string>
  levels!: Table<Level, string>
  lessons!: Table<Lesson, string>
  activity!: Table<ActivityRow, string>
  sync_queue!: Table<SyncQueueRow, string>
  child_profiles!: Table<ChildProfile, string>
  progress!: Table<ProgressRow, string>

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
  }
}

export const db = new VidyaDB()
