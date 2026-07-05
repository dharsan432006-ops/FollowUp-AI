import type { Lead, LeadStage } from '../../lib/types'
import { STAGE_COLORS, STAGE_LABELS } from '../../lib/types'
import { ScoreBadge } from '../ui/Badge'
import { Link } from 'react-router-dom'

interface KanbanColumnProps {
  stage: LeadStage
  leads: Lead[]
  onStageChange: (leadId: string, newStage: LeadStage) => void
  onLostDrop?: (leadId: string) => void
}

export function KanbanColumn({ stage, leads, onStageChange, onLostDrop }: KanbanColumnProps) {
  const color = STAGE_COLORS[stage]

  return (
    <div className="flex-shrink-0 w-64 bg-[#F5F5F4] dark:bg-[#1C1917]/50 rounded-xl p-3">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
          <h3 className="font-semibold text-sm text-[#1C1917] dark:text-[#FAFAF9]">{STAGE_LABELS[stage]}</h3>
        </div>
        <span className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] bg-white dark:bg-[#292524] px-2 py-0.5 rounded-full">
          {leads.length}
        </span>
      </div>

      <div className="space-y-2 min-h-[120px]">
        {leads.map((lead) => {
          const daysSince = Math.floor((Date.now() - new Date(lead.lastContact).getTime()) / 86400000)
          return (
            <div key={lead.id} className="bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-150">
              <Link to={`/leads/${lead.id}`} className="block">
                <div className="flex items-start justify-between mb-1">
                  <span className="font-medium text-sm text-[#1C1917] dark:text-[#FAFAF9]">{lead.name}</span>
                  <ScoreBadge score={lead.score} />
                </div>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-2">{lead.business}</p>
              </Link>
              <div className="flex items-center justify-between text-xs text-[#A8A29E]">
                <span>{daysSince === 0 ? 'Today' : `${daysSince}d ago`}</span>
                {stage !== 'won' && stage !== 'lost' && (
                  <div className="flex gap-1">
                    <select
                      value={stage}
                      onChange={(e) => {
                        const newStage = e.target.value as LeadStage
                        if (newStage === 'lost' && onLostDrop) {
                          onLostDrop(lead.id)
                        } else {
                          onStageChange(lead.id, newStage)
                        }
                      }}
                      className="text-xs bg-transparent border-none text-[#EA580C] font-medium cursor-pointer focus:outline-none"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {(['new', 'contacted', 'interested', 'negotiating', 'won', 'lost'] as LeadStage[]).map((s) => (
                        <option key={s} value={s}>{STAGE_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          )
        })}
        {leads.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-[#A8A29E] border-2 border-dashed border-[#E7E5E4] dark:border-[#292524] rounded-lg">
            Drop leads here
          </div>
        )}
      </div>
    </div>
  )
}
