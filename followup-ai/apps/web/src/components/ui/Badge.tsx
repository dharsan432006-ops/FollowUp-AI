import type { ReactNode } from 'react'
import { SCORE_COLORS, STAGE_COLORS } from '../../lib/types'
import type { LeadScore, LeadStage } from '../../lib/types'

interface StageBadgeProps {
  stage: LeadStage
}

interface ScoreBadgeProps {
  score: LeadScore
}

interface TagBadgeProps {
  children: ReactNode
  onRemove?: () => void
}

export function StageBadge({ stage }: StageBadgeProps) {
  if (!stage) return null
  const color = STAGE_COLORS[stage]
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ backgroundColor: `${color}18`, color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {stage.charAt(0).toUpperCase() + stage.slice(1)}
    </span>
  )
}

export function ScoreBadge({ score }: ScoreBadgeProps) {
  if (!score) return null
  const color = SCORE_COLORS[score]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78716C] dark:text-[#A8A29E]">
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {score.charAt(0).toUpperCase() + score.slice(1)}
    </span>
  )
}

export function TagBadge({ children, onRemove }: TagBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5F5F4] dark:bg-[#292524] text-[#78716C] dark:text-[#A8A29E] rounded-full text-xs font-medium">
      {children}
      {onRemove && (
        <button onClick={onRemove} className="ml-0.5 hover:text-[#DC2626] cursor-pointer text-current">
          &times;
        </button>
      )}
    </span>
  )
}
