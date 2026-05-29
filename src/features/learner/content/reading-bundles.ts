import {
  BEGINNER_LEVEL_ID,
  LETTER_LEVEL_ID,
  PARAGRAPH_LEVEL_ID,
  READING_SUBJECT_ID,
  STORY_LEVEL_ID,
  WORD_LEVEL_ID,
} from '../../../lib/seed'

export { BEGINNER_LEVEL_ID, LETTER_LEVEL_ID, PARAGRAPH_LEVEL_ID, READING_SUBJECT_ID, STORY_LEVEL_ID, WORD_LEVEL_ID }

export type ReadingLevelName = 'Beginner' | 'Letter' | 'Word' | 'Paragraph' | 'Story'

export interface LessonItem {
  id: string
  display: string
  supportText: string
  audioText: string
}

export interface LessonContent {
  lesson_id: string
  level_id: string
  title: string
  instruction: string
  items: LessonItem[]
}

export interface ReadingBundle {
  id: string
  level_id: string
  level_name: ReadingLevelName
  subject_id: string
  language: 'hi' | 'en'
  version: number
  lessons: LessonContent[]
}

function lessonId(levelRank: number, lessonRank: number) {
  return `00000000-0000-0000-0003-${String(levelRank).padStart(4, '0')}${String(lessonRank).padStart(8, '0')}`
}

export const READING_LEVELS = [
  { id: BEGINNER_LEVEL_ID, name: 'Beginner', rank: 1 },
  { id: LETTER_LEVEL_ID, name: 'Letter', rank: 2 },
  { id: WORD_LEVEL_ID, name: 'Word', rank: 3 },
  { id: PARAGRAPH_LEVEL_ID, name: 'Paragraph', rank: 4 },
  { id: STORY_LEVEL_ID, name: 'Story', rank: 5 },
] as const

export const DEFAULT_READING_LEVEL_ID = BEGINNER_LEVEL_ID

export const READING_BUNDLES: ReadingBundle[] = [
  {
    id: `${BEGINNER_LEVEL_ID}:hi`,
    level_id: BEGINNER_LEVEL_ID,
    level_name: 'Beginner',
    subject_id: READING_SUBJECT_ID,
    language: 'hi',
    version: 1,
    lessons: [
      {
        lesson_id: lessonId(1, 1),
        level_id: BEGINNER_LEVEL_ID,
        title: 'ध्वनि सुनो',
        instruction: 'आवाज सुनो और चित्र वाला शब्द बोलो।',
        items: [
          { id: 'b-hi-1-a', display: 'आ', supportText: 'आम', audioText: 'आ से आम' },
          { id: 'b-hi-1-b', display: 'म', supportText: 'माला', audioText: 'म से माला' },
          { id: 'b-hi-1-c', display: 'क', supportText: 'कमल', audioText: 'क से कमल' },
        ],
      },
      {
        lesson_id: lessonId(1, 2),
        level_id: BEGINNER_LEVEL_ID,
        title: 'पहली आवाज',
        instruction: 'शब्द की पहली आवाज पहचानो।',
        items: [
          { id: 'b-hi-2-a', display: 'न', supportText: 'नल', audioText: 'नल की पहली आवाज न है' },
          { id: 'b-hi-2-b', display: 'र', supportText: 'रथ', audioText: 'रथ की पहली आवाज र है' },
          { id: 'b-hi-2-c', display: 'स', supportText: 'सूरज', audioText: 'सूरज की पहली आवाज स है' },
        ],
      },
    ],
  },
  {
    id: `${LETTER_LEVEL_ID}:hi`,
    level_id: LETTER_LEVEL_ID,
    level_name: 'Letter',
    subject_id: READING_SUBJECT_ID,
    language: 'hi',
    version: 1,
    lessons: [
      {
        lesson_id: lessonId(2, 1),
        level_id: LETTER_LEVEL_ID,
        title: 'अ, आ, इ',
        instruction: 'अक्षर सुनो, बोलो, फिर पहचानो।',
        items: [
          { id: 'l-hi-1-a', display: 'अ', supportText: 'अनार', audioText: 'अ से अनार' },
          { id: 'l-hi-1-b', display: 'आ', supportText: 'आम', audioText: 'आ से आम' },
          { id: 'l-hi-1-c', display: 'इ', supportText: 'इमली', audioText: 'इ से इमली' },
        ],
      },
      {
        lesson_id: lessonId(2, 2),
        level_id: LETTER_LEVEL_ID,
        title: 'क, ख, ग',
        instruction: 'अक्षर पढ़ो और शब्द बोलो।',
        items: [
          { id: 'l-hi-2-a', display: 'क', supportText: 'कमल', audioText: 'क से कमल' },
          { id: 'l-hi-2-b', display: 'ख', supportText: 'खरगोश', audioText: 'ख से खरगोश' },
          { id: 'l-hi-2-c', display: 'ग', supportText: 'गमला', audioText: 'ग से गमला' },
        ],
      },
      {
        lesson_id: lessonId(2, 3),
        level_id: LETTER_LEVEL_ID,
        title: 'च, ज, ट',
        instruction: 'बड़े अक्षर को छूकर आवाज सुनो।',
        items: [
          { id: 'l-hi-3-a', display: 'च', supportText: 'चम्मच', audioText: 'च से चम्मच' },
          { id: 'l-hi-3-b', display: 'ज', supportText: 'जहाज', audioText: 'ज से जहाज' },
          { id: 'l-hi-3-c', display: 'ट', supportText: 'टमाटर', audioText: 'ट से टमाटर' },
        ],
      },
    ],
  },
  {
    id: `${WORD_LEVEL_ID}:hi`,
    level_id: WORD_LEVEL_ID,
    level_name: 'Word',
    subject_id: READING_SUBJECT_ID,
    language: 'hi',
    version: 1,
    lessons: [
      {
        lesson_id: lessonId(3, 1),
        level_id: WORD_LEVEL_ID,
        title: 'सरल शब्द',
        instruction: 'शब्द सुनो और पढ़कर बोलो।',
        items: [
          { id: 'w-hi-1-a', display: 'घर', supportText: 'घर', audioText: 'घर' },
          { id: 'w-hi-1-b', display: 'जल', supportText: 'जल', audioText: 'जल' },
          { id: 'w-hi-1-c', display: 'फल', supportText: 'फल', audioText: 'फल' },
        ],
      },
      {
        lesson_id: lessonId(3, 2),
        level_id: WORD_LEVEL_ID,
        title: 'मात्रा वाले शब्द',
        instruction: 'मात्रा पर ध्यान देकर शब्द पढ़ो।',
        items: [
          { id: 'w-hi-2-a', display: 'किताब', supportText: 'कि-ताब', audioText: 'किताब' },
          { id: 'w-hi-2-b', display: 'मछली', supportText: 'म-छ-ली', audioText: 'मछली' },
          { id: 'w-hi-2-c', display: 'रोटी', supportText: 'रो-टी', audioText: 'रोटी' },
        ],
      },
      {
        lesson_id: lessonId(3, 3),
        level_id: WORD_LEVEL_ID,
        title: 'तीन शब्द पढ़ो',
        instruction: 'हर शब्द पढ़ो और अर्थ बताओ।',
        items: [
          { id: 'w-hi-3-a', display: 'नीला', supportText: 'रंग', audioText: 'नीला' },
          { id: 'w-hi-3-b', display: 'खेलना', supportText: 'काम', audioText: 'खेलना' },
          { id: 'w-hi-3-c', display: 'बाजार', supportText: 'जगह', audioText: 'बाजार' },
        ],
      },
    ],
  },
  {
    id: `${PARAGRAPH_LEVEL_ID}:hi`,
    level_id: PARAGRAPH_LEVEL_ID,
    level_name: 'Paragraph',
    subject_id: READING_SUBJECT_ID,
    language: 'hi',
    version: 1,
    lessons: [
      {
        lesson_id: lessonId(4, 1),
        level_id: PARAGRAPH_LEVEL_ID,
        title: 'छोटा अनुच्छेद',
        instruction: 'दो वाक्य पढ़ो और बताओ क्या हुआ।',
        items: [
          { id: 'p-hi-1-a', display: 'रीना स्कूल गई। उसने किताब खोली।', supportText: 'रीना ने क्या खोला?', audioText: 'रीना स्कूल गई। उसने किताब खोली।' },
          { id: 'p-hi-1-b', display: 'राम ने बीज बोया। पौधा हरा हुआ।', supportText: 'पौधा कैसा हुआ?', audioText: 'राम ने बीज बोया। पौधा हरा हुआ।' },
        ],
      },
      {
        lesson_id: lessonId(4, 2),
        level_id: PARAGRAPH_LEVEL_ID,
        title: 'समझकर पढ़ो',
        instruction: 'पढ़कर सही उत्तर बोलो।',
        items: [
          { id: 'p-hi-2-a', display: 'सुबह बारिश हुई। बच्चे छतरी लेकर निकले।', supportText: 'बच्चे क्या लेकर निकले?', audioText: 'सुबह बारिश हुई। बच्चे छतरी लेकर निकले।' },
          { id: 'p-hi-2-b', display: 'मोहन ने पानी भरा। उसने पौधे को पानी दिया।', supportText: 'मोहन ने पानी किसे दिया?', audioText: 'मोहन ने पानी भरा। उसने पौधे को पानी दिया।' },
        ],
      },
    ],
  },
  {
    id: `${STORY_LEVEL_ID}:hi`,
    level_id: STORY_LEVEL_ID,
    level_name: 'Story',
    subject_id: READING_SUBJECT_ID,
    language: 'hi',
    version: 1,
    lessons: [
      {
        lesson_id: lessonId(5, 1),
        level_id: STORY_LEVEL_ID,
        title: 'नीम का पेड़',
        instruction: 'कहानी पढ़ो और अंत अपने शब्दों में बताओ।',
        items: [
          {
            id: 's-hi-1-a',
            display: 'गांव में एक पुराना नीम का पेड़ था। गर्मी में बच्चे उसकी छाया में बैठते थे। एक दिन पेड़ सूखने लगा। बच्चों ने रोज पानी दिया। कुछ दिनों में पेड़ फिर हरा हो गया।',
            supportText: 'बच्चों ने पेड़ की मदद कैसे की?',
            audioText: 'गांव में एक पुराना नीम का पेड़ था। गर्मी में बच्चे उसकी छाया में बैठते थे। एक दिन पेड़ सूखने लगा। बच्चों ने रोज पानी दिया। कुछ दिनों में पेड़ फिर हरा हो गया।',
          },
        ],
      },
      {
        lesson_id: lessonId(5, 2),
        level_id: STORY_LEVEL_ID,
        title: 'साझा डिब्बा',
        instruction: 'कहानी पढ़कर मुख्य बात बोलो।',
        items: [
          {
            id: 's-hi-2-a',
            display: 'सीमा अपना खाना लाई थी। उसके दोस्त रवि के पास डिब्बा नहीं था। सीमा ने अपनी रोटी और सब्जी आधी बांट दी। दोनों ने मिलकर खाना खाया और खेल में भी साथ रहे।',
            supportText: 'सीमा ने क्या अच्छा काम किया?',
            audioText: 'सीमा अपना खाना लाई थी। उसके दोस्त रवि के पास डिब्बा नहीं था। सीमा ने अपनी रोटी और सब्जी आधी बांट दी। दोनों ने मिलकर खाना खाया और खेल में भी साथ रहे।',
          },
        ],
      },
    ],
  },
]

export const LETTER_LESSONS = READING_BUNDLES.find(bundle => bundle.level_id === LETTER_LEVEL_ID && bundle.language === 'hi')!.lessons

export function getDefaultBundleForLevel(levelId: string): ReadingBundle {
  return READING_BUNDLES.find(bundle => bundle.level_id === levelId && bundle.language === 'hi')
    ?? READING_BUNDLES[0]
}

export function getBundleLessons(levelId: string): LessonContent[] {
  return getDefaultBundleForLevel(levelId).lessons
}
