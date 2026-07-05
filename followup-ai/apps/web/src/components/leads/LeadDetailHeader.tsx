import type { Lead, LeadStage } from '../../lib/types'
import { STAGE_LABELS, SCORE_COLORS } from '../../lib/types'
import { StageBadge, TagBadge } from '../ui/Badge'
import { useUpdateLead } from '../../hooks/useLeads'

interface LeadDetailHeaderProps {
  lead: Lead
}

export function LeadDetailHeader({ lead }: LeadDetailHeaderProps) {
  const updateLead = useUpdateLead()

  const handleStageChange = (stage: LeadStage) => {
    updateLead.mutate({ id: lead.id, data: { stage } })
  }

  const removeTag = (tag: string) => {
    updateLead.mutate({ id: lead.id, data: { tags: lead.tags.filter(t => t !== tag) } })
  }

  return (
    <div className="bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">{lead.name}</h1>
            <StageBadge stage={lead.stage} />
          </div>
          <p className="text-[#78716C] dark:text-[#A8A29E]">{lead.business}</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={lead.stage}
            onChange={(e) => handleStageChange(e.target.value as LeadStage)}
            className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#1C1917] dark:text-[#FAFAF9] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
          >
            {Object.entries(STAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
        <div className="flex items-center gap-2 text-[#78716C] dark:text-[#A8A29E]">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          {lead.email}
        </div>
        <div className="flex items-center gap-2 text-[#78716C] dark:text-[#A8A29E]">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          {lead.phone}
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: SCORE_COLORS[lead.score] }} />
          <span className="text-[#78716C] dark:text-[#A8A29E] capitalize">{lead.score} lead</span>
        </div>
      </div>

      {lead.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {lead.tags.map((tag) => (
            <TagBadge key={tag} onRemove={() => removeTag(tag)}>{tag}</TagBadge>
          ))}
        </div>
      )}
    </div>
  )
}
