import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface CompetitorInsightCardProps { leadId: string }

export function CompetitorInsightCard({ leadId }: CompetitorInsightCardProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['competitorDetection', leadId],
    queryFn: () => LemmaClient.getCompetitorDetection(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-24 w-full" />
  if (!data || data.competitorCount === 0) return null

  const { mentions, insight, recommendedStrategy, competitorCount } = data

  return (
    <Card className="p-4 border-l-4" style={{ borderLeftColor: '#EA580C' }}>
      <div className="flex items-center gap-2 mb-2">
        <svg className="w-4 h-4 text-[#EA580C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Competitor Intelligence</h3>
        <span className="text-xs text-[#EA580C] font-medium">{competitorCount} mention(s)</span>
      </div>
      {insight && <p className="text-sm text-[#78716C] mb-2">{insight}</p>}
      {recommendedStrategy && (
        <div className="bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-3">
          <p className="text-xs font-medium text-[#1C1917] dark:text-[#FAFAF9] mb-1">Recommended Strategy</p>
          <p className="text-xs text-[#78716C]">{recommendedStrategy}</p>
        </div>
      )}
      {mentions.length > 0 && (
        <details className="mt-2">
          <summary className="text-xs text-[#78716C] cursor-pointer hover:text-[#EA580C]">View mentions</summary>
          <div className="mt-2 space-y-1">
            {mentions.map((m, i) => (
              <div key={i} className="text-xs text-[#78716C] flex items-start gap-2">
                <span className="px-1 py-0.5 rounded bg-[#F5F5F4] dark:bg-[#292524] font-medium text-[10px]">{m.keyword}</span>
                <span className="truncate">{m.message?.slice(0, 60)}</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </Card>
  )
}
