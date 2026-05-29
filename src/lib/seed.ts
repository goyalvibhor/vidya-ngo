import { db } from './db'

export const READING_SUBJECT_ID = '00000000-0000-0000-0001-000000000001'
export const BEGINNER_LEVEL_ID = '00000000-0000-0000-0002-000000000001'
export const LETTER_LEVEL_ID = '00000000-0000-0000-0002-000000000002'
export const WORD_LEVEL_ID = '00000000-0000-0000-0002-000000000003'
export const PARAGRAPH_LEVEL_ID = '00000000-0000-0000-0002-000000000004'
export const STORY_LEVEL_ID = '00000000-0000-0000-0002-000000000005'

const SEED_LESSONS = [
  { id: '00000000-0000-0000-0003-000100000001', level_id: BEGINNER_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'ध्वनि सुनो', order_index: 1, language: 'hi' },
  { id: '00000000-0000-0000-0003-000100000002', level_id: BEGINNER_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'पहली आवाज', order_index: 2, language: 'hi' },
  { id: '00000000-0000-0000-0003-000200000001', level_id: LETTER_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'अ, आ, इ', order_index: 1, language: 'hi' },
  { id: '00000000-0000-0000-0003-000200000002', level_id: LETTER_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'क, ख, ग', order_index: 2, language: 'hi' },
  { id: '00000000-0000-0000-0003-000200000003', level_id: LETTER_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'च, ज, ट', order_index: 3, language: 'hi' },
  { id: '00000000-0000-0000-0003-000300000001', level_id: WORD_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'सरल शब्द', order_index: 1, language: 'hi' },
  { id: '00000000-0000-0000-0003-000300000002', level_id: WORD_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'मात्रा वाले शब्द', order_index: 2, language: 'hi' },
  { id: '00000000-0000-0000-0003-000300000003', level_id: WORD_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'तीन शब्द पढ़ो', order_index: 3, language: 'hi' },
  { id: '00000000-0000-0000-0003-000400000001', level_id: PARAGRAPH_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'छोटा अनुच्छेद', order_index: 1, language: 'hi' },
  { id: '00000000-0000-0000-0003-000400000002', level_id: PARAGRAPH_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'समझकर पढ़ो', order_index: 2, language: 'hi' },
  { id: '00000000-0000-0000-0003-000500000001', level_id: STORY_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'नीम का पेड़', order_index: 1, language: 'hi' },
  { id: '00000000-0000-0000-0003-000500000002', level_id: STORY_LEVEL_ID, subject_id: READING_SUBJECT_ID, title: 'साझा डिब्बा', order_index: 2, language: 'hi' },
]

export async function seedReferenceData(): Promise<void> {
  await db.transaction('rw', [db.reference_subjects, db.levels, db.lessons], async () => {
    await db.reference_subjects.put({ id: READING_SUBJECT_ID, name: 'Reading' })
    await db.levels.bulkPut([
      { id: BEGINNER_LEVEL_ID, subject_id: READING_SUBJECT_ID, name: 'Beginner', rank: 1 },
      { id: LETTER_LEVEL_ID, subject_id: READING_SUBJECT_ID, name: 'Letter', rank: 2 },
      { id: WORD_LEVEL_ID, subject_id: READING_SUBJECT_ID, name: 'Word', rank: 3 },
      { id: PARAGRAPH_LEVEL_ID, subject_id: READING_SUBJECT_ID, name: 'Paragraph', rank: 4 },
      { id: STORY_LEVEL_ID, subject_id: READING_SUBJECT_ID, name: 'Story', rank: 5 },
    ])
    await db.lessons.bulkPut(SEED_LESSONS)
  })
}
