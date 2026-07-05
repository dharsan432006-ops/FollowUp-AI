import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface ColdStartDetectorProps { leadId: string }

export function ColdStartDetector({ leadId }: ColdStartDetectorProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['coldStart', leadId],
    queryFn: () => LemmaClient.getColdStartAnalysis(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-24 w-full" />
  if (!data) return null

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm">🧊</span>
        <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Cold Start Analysis</h4>
        {data.is_cold_start && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#3B82F6]/10 text-[#3B82F6] font-medium">New Lead</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-xs text-[#78716C]">Days active</p>
          <p className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">{data.days_since_creation}d</p>
        </div>
        <div>
          <p className="text-xs text-[#78716C]">Scoring model</p>
          <p className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">{data.scoring_model === 'cold_start' ? 'Cold Start' : 'Standard'}</p>
        </div>
      </div>
      {data.is_cold_start && (
        <p className="text-xs text-[#3B82F6] mt-2">
          Fresh lead — priority boosted to {data.adjusted_priority} to prevent unfair burying in queue.
        </p>
      )}
    </Card>
  )
}
