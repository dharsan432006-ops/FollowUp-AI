import { Link } from 'react-router-dom'
import type { Lead } from '../../lib/types'
import { StageBadge, ScoreBadge, TagBadge } from '../ui/Badge'

interface LeadTableProps {
  leads: Lead[]
}

export function LeadTable({ leads }: LeadTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E7E5E4] dark:border-[#292524]">
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Name</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Business</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Stage</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Score</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Conv.</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Ghost</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Last Contact</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Tags</th>
            <th className="text-left py-3 px-4 font-medium text-[#78716C] dark:text-[#A8A29E] text-xs uppercase tracking-wider">Source</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr
              key={lead.id}
              className="border-b border-[#E7E5E4] dark:border-[#292524] hover:bg-[#F5F5F4] dark:hover:bg-[#292524]/50 transition-colors duration-150"
            >
              <td className="py-3 px-4">
                <Link to={`/leads/${lead.id}`} className="font-medium text-[#1C1917] dark:text-[#FAFAF9] hover:text-[#EA580C]">
                  {lead.name}
                </Link>
              </td>
              <td className="py-3 px-4 text-[#78716C] dark:text-[#A8A29E]">{lead.business}</td>
              <td className="py-3 px-4"><StageBadge stage={lead.stage} /></td>
              <td className="py-3 px-4"><ScoreBadge score={lead.score} /></td>
              <td className="py-3 px-4">
                {lead.conversion_probability != null ? (
                  <span className={`font-medium text-xs ${lead.conversion_probability >= 70 ? 'text-[#16A34A]' : lead.conversion_probability >= 40 ? 'text-[#F59E0B]' : 'text-[#DC2626]'}`}>
                    {lead.conversion_probability}%
                  </span>
                ) : <span className="text-xs text-[#A8A29E]">—</span>}
              </td>
              <td className="py-3 px-4">
                {lead.ghost_score != null ? (
                  <span className={`font-medium text-xs ${lead.ghost_score >= 70 ? 'text-[#16A34A]' : lead.ghost_score >= 40 ? 'text-[#F59E0B]' : 'text-[#DC2626]'}`}>
                    {lead.ghost_score}
                  </span>
                ) : <span className="text-xs text-[#A8A29E]">—</span>}
              </td>
              <td className="py-3 px-4 text-[#78716C] dark:text-[#A8A29E]">{new Date(lead.lastContact).toLocaleDateString()}</td>
              <td className="py-3 px-4">
                <div className="flex flex-wrap gap-1">
                  {lead.tags.slice(0, 2).map((tag) => (<TagBadge key={tag}>{tag}</TagBadge>))}
                  {lead.tags.length > 2 && <span className="text-xs text-[#78716C]">+{lead.tags.length - 2}</span>}
                </div>
              </td>
              <td className="py-3 px-4 text-[#78716C] dark:text-[#A8A29E]">{lead.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
