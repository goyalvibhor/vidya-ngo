import React from 'react'
import { useTranslation } from 'react-i18next'
import { computeGap } from '../../../lib/numeracyChecker'
import { demonstratedLevelGrade } from '../../../lib/numeracyChecker'

interface Topic {
  id: string
  rank: number
  name: string
  grade_equivalent: number
}

interface Props {
  topics: Topic[]
  passedTopicIds: string[]
  currentTopicId: string
  enrolledGrade: number
  onStartTopic: () => void
  onParentView?: () => void
}

export default function TopicSelect({
  topics,
  passedTopicIds,
  currentTopicId,
  enrolledGrade,
  onStartTopic,
  onParentView,
}: Props) {
  const { t } = useTranslation()

  const levelGrade = demonstratedLevelGrade(passedTopicIds, topics)
  const gap = computeGap(levelGrade, enrolledGrade)

  // Group topics by grade_equivalent for section headers
  const gradeGroups: { grade: number; topics: Topic[] }[] = []
  for (const topic of topics) {
    const last = gradeGroups[gradeGroups.length - 1]
    if (!last || last.grade !== topic.grade_equivalent) {
      gradeGroups.push({ grade: topic.grade_equivalent, topics: [topic] })
    } else {
      last.topics.push(topic)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="bg-accent/10 rounded-2xl p-4 space-y-1">
        <p className="text-xs text-primary/50 uppercase tracking-wide">
          {t('track2.topic_select.level_label')}
        </p>
        <p className="text-2xl font-strong text-primary">
          {levelGrade > 0
            ? t('track2.topic_select.grade_n', { grade: levelGrade })
            : t('track2.placement.grade_n', { grade: 1 })}
        </p>
        <p className="text-sm text-primary/60">
          {t('track2.topic_select.enrolled_label')}{' '}
          <span className="font-strong">
            {t('track2.topic_select.grade_n', { grade: enrolledGrade })}
          </span>
          {' · '}
          {gap > 0
            ? t('track2.topic_select.gap_n_grades', { n: gap })
            : t('track2.topic_select.at_grade')}
        </p>
      {/* For parents link */}
      {onParentView && (
        <button
          className="self-end text-sm text-accent underline min-h-touch px-1"
          onClick={onParentView}
        >
          {t('track2.topic_select.parent_view_btn')}
        </button>
      )}
      </div>

      {/* Topic list grouped by grade */}
      {gradeGroups.map(({ grade, topics: gradeTopics }) => (
        <div key={grade} className="space-y-2">
          <p className="text-xs font-strong text-primary/40 uppercase tracking-wide px-1">
            {t('track2.topic_select.grade_header', { grade })}
          </p>

          {gradeTopics.map(topic => {
            const isPassed  = passedTopicIds.includes(topic.id)
            const isCurrent = topic.id === currentTopicId
            const isLocked  = !isPassed && !isCurrent

            return (
              <div
                key={topic.id}
                className={`rounded-xl p-4 flex items-center justify-between gap-3 ${
                  isCurrent
                    ? 'bg-accent text-white'
                    : isPassed
                    ? 'bg-primary/5 text-primary'
                    : 'bg-primary/5 text-primary/40'
                }`}
              >
                {/* Topic name + status */}
                <div className="flex-1 min-w-0">
                  <p className={`font-strong truncate ${isCurrent ? 'text-white' : ''}`}>
                    {topic.name}
                  </p>
                  <p className={`text-xs mt-0.5 ${isCurrent ? 'text-white/80' : ''}`}>
                    {isPassed
                      ? t('track2.topic_select.mastered')
                      : isCurrent
                      ? t('track2.topic_select.current')
                      : t('track2.topic_select.locked')}
                  </p>
                </div>

                {/* Action or icon */}
                {isCurrent ? (
                  <button
                    className="min-h-touch px-5 py-2 bg-white text-accent font-strong rounded-xl text-sm shrink-0"
                    onClick={onStartTopic}
                  >
                    {passedTopicIds.length > 0
                      ? t('track2.topic_select.continue_btn')
                      : t('track2.topic_select.start_btn')}
                  </button>
                ) : isPassed ? (
                  <span className="text-lg shrink-0">✓</span>
                ) : (
                  <span className="text-lg shrink-0 opacity-30">🔒</span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
