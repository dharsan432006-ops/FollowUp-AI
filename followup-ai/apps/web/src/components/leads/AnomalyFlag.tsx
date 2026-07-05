import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface AnomalyFlagProps { leadId: string }

export function AnomalyFlag({ leadId }: AnomalyFlagProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['anomaly', leadId],
    queryFn: () => LemmaClient.detectAnomaly(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-16 w-full" />
  if (!data) return null

  if (!data.has_anomaly) return null

  return (
    <Card className="p-3 border-[#DC2626]/30 bg-[#DC2626]/5">
      <div className="flex items-start gap-2">
        <span className="text-lg">🚩</span>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-semibold text-[#DC2626]">Anomaly Detected</h4>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#DC2626]/10 text-[#DC2626] font-medium">{data.type}</span>
          </div>
          <p className="text-xs text-[#78716C] mb-2">{data.description}</p>
          {data.signals.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#A8A29E]">
              <span className="text-[#DC2626]">"{s.statement1}"</span>
              <span className="text-[#78716C]">vs</span>
              <span className="text-[#EA580C]">"{s.statement2}"</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
