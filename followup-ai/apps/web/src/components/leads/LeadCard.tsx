import { Link } from 'react-router-dom'
import type { Lead } from '../../lib/types'
import { StageBadge, ScoreBadge, TagBadge } from '../ui/Badge'
import { Card } from '../ui/Card'

interface LeadCardProps {
  lead: Lead
}

export function LeadCard({ lead }: LeadCardProps) {
  const ghostColor = lead.ghost_score != null
    ? lead.ghost_score >= 70 ? 'text-[#16A34A]' : lead.ghost_score >= 40 ? 'text-[#F59E0B]' : 'text-[#DC2626]'
    : ''

  return (
    <Link to={`/leads/${lead.id}`} className="block">
      <Card className="p-4 hover:shadow-md hover:border-[#EA580C]/30 transition-all duration-150 ease-out">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">{lead.name}</h3>
            <p className="text-sm text-[#78716C] dark:text-[#A8A29E]">{lead.business}</p>
          </div>
          <StageBadge stage={lead.stage} />
        </div>
        <div className="flex items-center gap-3 text-xs text-[#78716C] dark:text-[#A8A29E] mb-3">
          <ScoreBadge score={lead.score} />
          <span>{lead.source}</span>
          <span>·</span>
          <span>{new Date(lead.lastContact).toLocaleDateString()}</span>
        </div>
        {(lead.conversion_probability != null || lead.ghost_score != null) && (
          <div className="flex items-center gap-3 mb-3">
            {lead.conversion_probability != null && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[#78716C]">Conv:</span>
                <span className={`font-semibold ${lead.conversion_probability >= 70 ? 'text-[#16A34A]' : lead.conversion_probability >= 40 ? 'text-[#F59E0B]' : 'text-[#DC2626]'}`}>
                  {lead.conversion_probability}%
                </span>
              </div>
            )}
            {lead.ghost_score != null && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[#78716C]">Ghost:</span>
                <span className={`font-semibold ${ghostColor}`}>{lead.ghost_score}</span>
              </div>
            )}
          </div>
        )}
        {lead.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {lead.tags.map((tag) => (
              <TagBadge key={tag}>{tag}</TagBadge>
            ))}
          </div>
        )}
      </Card>
    </Link>
  )
}
