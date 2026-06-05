import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { db, type ProgressRow } from '../../../lib/db'
import type { AssessmentRow, Level } from '../../../lib/progressView'
import { useSpeech } from '../../learner/hooks/useSpeech'
import { computeMovement, getWeeklyLessonCount, buildHeadlineKey, type LevelMovement } from '../../../lib/progressView'
import NumeracyGapSection from './NumeracyGapSection'
import EntryPlacement from '../../track2/components/EntryPlacement'

// Level IDs for the Reading ladder (ordered by rank)
const READING_LADDER_LEVEL_IDS = [
  '00000000-0000-0000-0002-000000000001', // Beginner
  '00000000-0000-0000-0002-000000000002', // Letter
  '00000000-0000-0000-0002-000000000003', // Word
  '00000000-0000-0000-0002-000000000004', // Paragraph
  '00000000-0000-0000-0005-000000000005', // Story
]

// Movement colour + icon (never rely on colour alone: pair with icon)
const MOVEMENT_META: Record<LevelMovement, { icon: string; colorClass: string }> = {
  up:    { icon: '↑', colorClass: 'text-green-700' },
  down:  { icon: '↓', colorClass: 'text-red-700' },
  same:  { icon: '→', colorClass: 'text-primary/70' },
  first: { icon: '★', colorClass: 'text-accent' },
}

interface Props {
  childId: string
  childName: string
  onBack: () => void
  /** Set to true when rendered inside the parent view (read-only, no back button customisation needed) */
  readOnly?: boolean
}

interface ProgressData {
  assessments: AssessmentRow[]
  currentLevel: Level | null
  previousLevel: Level | null
  movement: LevelMovement
  weeklyCount: number
  levelById: Map<string, Level>
  ladderLevels: Level[]
}

export default function ChildProgressView({ childId, childName, onBack, readOnly }: Props) {
  const { t } = useTranslation()
  const { speak } = useSpeech()
  const [data, setData] = useState<ProgressData | null>(null)
  const [loading, setLoading] = useState(true)
  const [serverUserId, setServerUserId] = useState<string | null>(null)
  const [reassessing, setReassessing] = useState(false)
  const [reassessmentDelta, setReassessmentDelta] = useState<number | null>(null)

  useEffect(() => {
    load()
  }, [childId])

  async function load() {
    setLoading(true)

    // All data from Dexie — fully offline
    const [profile, allLevels, rawAssessments, progressRows, enrollments] = await Promise.all([
      db.child_profiles.get(childId),
      db.levels.toArray(),
      db.assessments.where('child_id').equals(childId).toArray(),
      db.progress.where('child_id').equals(childId).toArray() as Promise<ProgressRow[]>,
      db.enrollments.where('child_id').equals(childId).toArray(),
    ])
    setServerUserId(profile?.server_user_id ?? null)

    const levelById = new Map(allLevels.map(l => [l.id, l]))

    // Sort assessments newest-first by taken_at then client_ts
    const assessments = [...rawAssessments].sort((a, b) => {
      const d = b.taken_at.localeCompare(a.taken_at)
      return d !== 0 ? d : b.client_ts - a.client_ts
    })

    // Current level: latest enrollment, fall back to latest assessment level
    const sortedEnrollments = [...enrollments].sort((a, b) => b.client_ts - a.client_ts)
    const currentLevelId = sortedEnrollments[0]?.level_id ?? assessments[0]?.level_id ?? null
    const currentLevel = currentLevelId ? levelById.get(currentLevelId) ?? null : null

    // Previous level: second-most-recent assessment
    const previousLevelId = assessments[1]?.level_id ?? null
    const previousLevel = previousLevelId ? levelById.get(previousLevelId) ?? null : null

    const movement = computeMovement(assessments, levelById)
    const weeklyCount = getWeeklyLessonCount(progressRows)

    // Build the ordered ladder using the Reading level IDs
    const ladderLevels = READING_LADDER_LEVEL_IDS
      .map(id => levelById.get(id))
      .filter((l): l is Level => l !== undefined)
    // If the current level isn't in Reading, add it so it's always shown
    if (currentLevel && !READING_LADDER_LEVEL_IDS.includes(currentLevel.id)) {
      ladderLevels.push(currentLevel)
      ladderLevels.sort((a, b) => a.rank - b.rank)
    }

    setData({ assessments, currentLevel, previousLevel, movement, weeklyCount, levelById, ladderLevels })
    setLoading(false)
  }

  if (reassessing && serverUserId) {
    return (
      <EntryPlacement
        userId={serverUserId}
        childName={childName}
        kind="reassessment"
        onCancel={() => setReassessing(false)}
        onComplete={(_grade, _topicId) => {
          setReassessing(false)
          setReassessmentDelta(null) // NumeracyGapSection will re-fetch
        }}
      />
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-primary/30">…</div>
    )
  }

  if (!data) return null

  const { movement, currentLevel, previousLevel, weeklyCount, ladderLevels } = data
  const meta = MOVEMENT_META[movement]

  const { key: headlineKey, params: headlineParams } = buildHeadlineKey(
    movement,
    previousLevel ? t(`levels.${previousLevel.name.toLowerCase()}`) : undefined,
    currentLevel ? t(`levels.${currentLevel.name.toLowerCase()}`) : undefined
  )
  const headlineText = t(headlineKey, headlineParams)

  return (
    <div className="flex flex-col gap-6">
      {/* Back */}
      {!readOnly && (
        <button
          className="text-sm text-accent underline self-start min-h-touch px-1"
          onClick={onBack}
        >
          ← {t('volunteer.back_to_groups')}
        </button>
      )}

      {/* Child name */}
      <h2 className="text-xl font-strong text-primary">{childName}</h2>

      {/* Headline — tappable to play audio */}
      <button
        className="flex items-center gap-3 bg-primary/5 rounded-2xl px-5 py-4 text-left active:scale-95 transition-transform w-full"
        onClick={() => speak(headlineText)}
        aria-label={t('volunteer.progress.tap_to_hear_headline')}
      >
        <span className={`text-3xl leading-none select-none ${meta.colorClass}`} aria-hidden="true">
          {meta.icon}
        </span>
        <span className="text-base font-strong text-primary leading-snug">
          {headlineText}
        </span>
        <span className="ml-auto text-primary/30 text-lg" aria-hidden="true">🔊</span>
      </button>

      {/* Level ladder */}
      <div aria-label={t('volunteer.progress.level_ladder_label')}>
        <p className="text-xs text-primary/50 uppercase tracking-wide mb-2">
          {t('volunteer.progress.level_ladder_label')}
        </p>
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {ladderLevels.map((level, i) => {
            const isCurrent = level.id === currentLevel?.id
            const isPrevious = !isCurrent && level.id === previousLevel?.id
            const isPast = currentLevel && level.rank < currentLevel.rank
            return (
              <React.Fragment key={level.id}>
                {/* Step */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isCurrent
                        ? 'bg-accent border-accent text-white'
                        : isPrevious
                        ? 'bg-white border-primary/40 text-primary/50'
                        : isPast
                        ? 'bg-accent/20 border-accent/30 text-accent/70'
                        : 'bg-white border-primary/15 text-primary/30'
                    }`}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    {isCurrent ? (
                      <span className="text-lg" aria-hidden="true">●</span>
                    ) : isPrevious ? (
                      <span className="text-sm" aria-hidden="true">○</span>
                    ) : (
                      <span className="text-xs font-strong" aria-hidden="true">
                        {level.rank}
                      </span>
                    )}
                  </div>
                  <span className={`text-xs text-center leading-none w-12 ${isCurrent ? 'text-accent font-strong' : 'text-primary/50'}`}>
                    {t(`levels.${level.name.toLowerCase()}`)}
                  </span>
                </div>
                {/* Connector */}
                {i < ladderLevels.length - 1 && (
                  <div className={`h-0.5 flex-1 min-w-2 ${
                    isPast || isCurrent ? 'bg-accent/40' : 'bg-primary/10'
                  }`} aria-hidden="true" />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {/* Recent activity */}
      <div className="flex items-center gap-3 bg-primary/5 rounded-xl px-4 py-3">
        <span className="text-2xl" aria-hidden="true">📚</span>
        <span className="text-base text-primary">
          {t('volunteer.progress.lessons_this_week', { count: weeklyCount })}
        </span>
      </div>

      {/* Numeracy gap (online-only; hidden when offline or not placed) */}
      <NumeracyGapSection serverUserId={serverUserId} key={reassessmentDelta} />

      {/* Reassess button (only shown when child has a server profile) */}
      {serverUserId && (
        <button
          className="min-h-touch w-full border-2 border-accent text-accent font-strong rounded-xl px-6 py-3 active:scale-95 transition-transform text-sm"
          onClick={() => setReassessing(true)}
        >
          {t('volunteer.reassess_btn', { name: childName })}
        </button>
      )}
    </div>
  )
}
