import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import type { GhostFactor } from '../../lib/types'

interface GhostDetectorBadgeProps { leadId: string }

export function GhostDetectorBadge({ leadId }: GhostDetectorBadgeProps) {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['ghostScore', leadId],
    queryFn: () => LemmaClient.getGhostScore(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <div className="h-6 w-24 bg-[#E7E5E4] dark:bg-[#292524] rounded animate-pulse" />
  if (!data) return null

  const { probability, confidence, factors, ghost_score } = data
  const color = probability >= 70 ? '#16A34A' : probability >= 40 ? '#F59E0B' : '#DC2626'

  return (
    <Card className="p-4 relative overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onClick={() => refetch()}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Conversion Probability</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold" style={{ color }}>{probability}%</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
              confidence === 'high' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
              confidence === 'medium' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
              'bg-[#78716C]/10 text-[#78716C]'
            }`}>{confidence}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">Ghost Score</p>
          <p className="text-lg font-semibold text-[#DC2626]">{ghost_score}</p>
        </div>
      </div>
      <div className="w-full h-1.5 bg-[#E7E5E4] dark:bg-[#292524] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${probability}%`, backgroundColor: color }} />
      </div>
      {factors.length > 0 && (
        <div className="mt-3 space-y-1">
          {factors.slice(0, 3).map((f: GhostFactor, i: number) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                f.impact === 'positive' ? 'bg-[#16A34A]' :
                f.impact === 'negative' ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'
              }`} />
              <span className="truncate">{f.detail}</span>
            </div>
          ))}
          {factors.length > 3 && <p className="text-xs text-[#A8A29E]">+{factors.length - 3} more factors</p>}
        </div>
      )}
    </Card>
  )
}
