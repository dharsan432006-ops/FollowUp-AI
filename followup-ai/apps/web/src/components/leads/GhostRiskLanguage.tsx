import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface GhostRiskLanguageProps { leadId: string }

export function GhostRiskLanguage({ leadId }: GhostRiskLanguageProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['ghostRisk', leadId],
    queryFn: () => LemmaClient.detectGhostRisk(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data) return null

  const riskColor = data.ghosting_likelihood === 'high' ? 'text-[#DC2626]' : data.ghosting_likelihood === 'medium' ? 'text-[#F59E0B]' : 'text-[#16A34A]'
  const riskBg = data.ghosting_likelihood === 'high' ? 'bg-[#DC2626]/10' : data.ghosting_likelihood === 'medium' ? 'bg-[#F59E0B]/10' : 'bg-[#16A34A]/10'

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Ghost Risk Language</h3>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${riskBg} ${riskColor}`}>
          {data.ghosting_likelihood.toUpperCase()} risk
        </span>
      </div>
      {data.non_committal_phrases.length > 0 ? (
        <div className="space-y-2 mb-3">
          {data.non_committal_phrases.map((p, i) => (
            <div key={i} className="flex items-center justify-between text-sm bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-2">
              <div>
                <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">"{p.phrase}"</span>
                <span className="text-[#78716C] text-xs ml-2">×{p.count}</span>
              </div>
              <span className="text-xs text-[#78716C]">{p.context}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#16A34A] mb-3">No ghost-risk language detected. Lead is communicating clearly.</p>
      )}
      <div className="flex items-center justify-between text-xs text-[#78716C] pt-2 border-t border-[#E7E5E4] dark:border-[#292524]">
        <span>Historically: {(data.historical_similar || []).map(h => `${h.outcome} (${h.count})`).join(' · ')}</span>
        <span className="text-[#EA580C] font-medium cursor-pointer" title={data.recommendation}>Suggestion →</span>
      </div>
    </Card>
  )
}
