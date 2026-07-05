import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface PriceSensitivityDetectorProps { leadId: string }

export function PriceSensitivityDetector({ leadId }: PriceSensitivityDetectorProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['priceSensitivity', leadId],
    queryFn: () => LemmaClient.detectPriceSensitivity(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data) return null

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Price Sensitivity</h3>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${data.is_price_sensitive ? 'bg-[#DC2626]/10 text-[#DC2626]' : 'bg-[#16A34A]/10 text-[#16A34A]'}`}>
          {data.is_price_sensitive ? 'Sensitive' : 'Not Sensitive'}
        </span>
      </div>
      {data.triggers.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {data.triggers.map((t, i) => (
            <div key={i} className="text-sm flex items-center gap-2">
              <span className="text-[#DC2626]">⚠</span>
              <span className="text-[#1C1917] dark:text-[#FAFAF9]">"{t.phrase}"</span>
              <span className="text-xs text-[#78716C]">×{t.count}</span>
              <span className="text-xs text-[#A8A29E]">{t.context}</span>
            </div>
          ))}
        </div>
      )}
      {data.competitor_mentions.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-[#78716C] mb-1">Competitors mentioned:</p>
          <div className="flex flex-wrap gap-1">
            {data.competitor_mentions.map((c, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded-full border border-[#3B82F6]/20 bg-[#3B82F6]/10 text-[#3B82F6]">{c}</span>
            ))}
          </div>
        </div>
      )}
      {data.historical_responses.length > 0 && (
        <div className="mb-2">
          <p className="text-xs font-medium text-[#78716C] mb-1">Past responses to similar objections:</p>
          <div className="space-y-1">
            {data.historical_responses.slice(0, 2).map((r, i) => (
              <div key={i} className="text-xs p-2 rounded-lg bg-[#F5F5F4] dark:bg-[#292524]">
                <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">"{r.response}"</span>
                <span className={`ml-2 ${r.outcome === 'won' ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>({r.outcome})</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="text-xs text-[#EA580C] font-medium pt-2 border-t border-[#E7E5E4] dark:border-[#292524]">{data.recommendation}</p>
    </Card>
  )
}
