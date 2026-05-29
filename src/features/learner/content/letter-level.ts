import { LETTER_LEVEL_ID } from '../../../lib/seed'

export { LETTER_LEVEL_ID }

export interface LetterItem {
  letter: string
  word: string
}

export interface LessonContent {
  lesson_id: string
  title_key: string
  items: LetterItem[]
}

export const LETTER_LESSONS: LessonContent[] = [
  {
    lesson_id: '00000000-0000-0000-0003-000000000001',
    title_key: 'learner.lessons.abc.title',
    items: [
      { letter: 'A', word: 'Apple' },
      { letter: 'B', word: 'Ball' },
      { letter: 'C', word: 'Cat' },
    ],
  },
  {
    lesson_id: '00000000-0000-0000-0003-000000000002',
    title_key: 'learner.lessons.def.title',
    items: [
      { letter: 'D', word: 'Dog' },
      { letter: 'E', word: 'Elephant' },
      { letter: 'F', word: 'Fish' },
    ],
  },
  {
    lesson_id: '00000000-0000-0000-0003-000000000003',
    title_key: 'learner.lessons.ghi.title',
    items: [
      { letter: 'G', word: 'Goat' },
      { letter: 'H', word: 'Hat' },
      { letter: 'I', word: 'Igloo' },
    ],
  },
]
