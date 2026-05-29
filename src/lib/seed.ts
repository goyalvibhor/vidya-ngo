import { db } from './db'

// Stable UUIDs — must match supabase/seed/001_tarl_reference_data.sql
export const READING_SUBJECT_ID = '00000000-0000-0000-0001-000000000001'
export const LETTER_LEVEL_ID    = '00000000-0000-0000-0002-000000000002'

const SEED_LESSONS = [
  {
    id: '00000000-0000-0000-0003-000000000001',
    level_id: LETTER_LEVEL_ID,
    subject_id: READING_SUBJECT_ID,
    title: 'Letters A, B, C',
    order_index: 1,
    language: 'en',
  },
  {
    id: '00000000-0000-0000-0003-000000000002',
    level_id: LETTER_LEVEL_ID,
    subject_id: READING_SUBJECT_ID,
    title: 'Letters D, E, F',
    order_index: 2,
    language: 'en',
  },
  {
    id: '00000000-0000-0000-0003-000000000003',
    level_id: LETTER_LEVEL_ID,
    subject_id: READING_SUBJECT_ID,
    title: 'Letters G, H, I',
    order_index: 3,
    language: 'en',
  },
]

export async function seedReferenceData(): Promise<void> {
  const existing = await db.reference_subjects.get(READING_SUBJECT_ID)
  if (existing) return

  await db.transaction('rw', [db.reference_subjects, db.levels, db.lessons], async () => {
    await db.reference_subjects.put({ id: READING_SUBJECT_ID, name: 'Reading' })
    await db.levels.put({
      id: LETTER_LEVEL_ID,
      subject_id: READING_SUBJECT_ID,
      name: 'Letter',
      rank: 2,
    })
    await db.lessons.bulkPut(SEED_LESSONS)
  })
}
