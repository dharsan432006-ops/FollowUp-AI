import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface CadenceRecommenderProps { leadId: string }

export function CadenceRecommender({ leadId }: CadenceRecommenderProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['cadence', leadId],
    queryFn: () => LemmaClient.getCadenceRecommendation(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-20 w-full" />
  if (!data) return null

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm">⏰</span>
        <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Cadence Recommendation</h4>
      </div>
      <div className="flex items-center gap-4 mb-2">
        <div className="text-center">
          <p className="text-xl font-bold text-[#EA580C]">Every {data.recommended_interval_days}d</p>
          <p className="text-[10px] text-[#78716C]">Optimal interval</p>
        </div>
        <div className="text-xs text-[#78716C] space-y-0.5">
          <p>Best channel: <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">{data.channel_preference}</span></p>
          <p>Historical best: <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">every {data.historical_best_interval}d</span></p>
        </div>
      </div>
      <p className="text-xs text-[#78716C]">{data.reasoning}</p>
    </Card>
  )
}
