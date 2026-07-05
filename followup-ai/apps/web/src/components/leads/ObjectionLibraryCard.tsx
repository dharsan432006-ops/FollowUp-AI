import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Skeleton'
import { useState } from 'react'
import type { ObjectionMatch, SimilarResponse } from '../../lib/types'

interface ObjectionLibraryCardProps { leadId: string; onUseResponse?: (text: string) => void }

const CATEGORY_COLORS: Record<string, string> = {
  price: '#DC2626', timing: '#F59E0B', trust: '#3B82F6',
  authority: '#78716C', need: '#16A34A', competitor: '#EA580C', budget: '#8B5CF6',
}

export function ObjectionLibraryCard({ leadId, onUseResponse }: ObjectionLibraryCardProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['objections', leadId],
    queryFn: () => LemmaClient.detectObjections(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data || data.length === 0) return null

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Objection Library</h3>
        <Button variant="ghost" size="sm" onClick={() => refetch()}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </Button>
      </div>
      <div className="space-y-2">
        {data.map((match: ObjectionMatch, i: number) => (
          <div key={i} className="border border-[#E7E5E4] dark:border-[#292524] rounded-lg overflow-hidden">
            <button
              onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
              className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[match.objection.category] || '#78716C' }} />
              <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] capitalize">{match.objection.category}</span>
              <span className="text-xs text-[#78716C] truncate flex-1">{match.objection.text}</span>
              {match.similarResponses.length > 0 && (
                <span className="text-xs text-[#EA580C] font-medium">{match.similarResponses.length} solutions</span>
              )}
            </button>
            {expandedIndex === i && match.similarResponses.length > 0 && (
              <div className="border-t border-[#E7E5E4] dark:border-[#292524] p-3 space-y-2 bg-[#F5F5F4]/50 dark:bg-[#292524]/50">
                {match.similarResponses.map((sr: SimilarResponse, j: number) => (
                  <div key={j} className="bg-white dark:bg-[#1C1917] rounded-lg p-3 border border-[#E7E5E4] dark:border-[#292524]">
                    <div className="flex items-center gap-2 text-xs text-[#78716C] mb-1">
                      <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">{sr.lead_name}</span>
                      {sr.business_name && <span>· {sr.business_name}</span>}
                      {sr.outcome && <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
                        sr.outcome === 'won' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
                        sr.outcome === 'interested' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
                        'bg-[#78716C]/10 text-[#78716C]'
                      }`}>{sr.outcome}</span>}
                    </div>
                    <p className="text-xs text-[#78716C] mb-2">
                      <span className="font-medium text-[#DC2626]">Objection:</span> {sr.objection_text}
                    </p>
                    <p className="text-xs text-[#1C1917] dark:text-[#FAFAF9] mb-2">
                      <span className="font-medium text-[#16A34A]">Response:</span> {sr.successful_response}
                    </p>
                    {sr.business_context && (
                      <p className="text-xs text-[#A8A29E] italic">{sr.business_context}</p>
                    )}
                    <div className="flex justify-end mt-2">
                      <Button size="sm" variant="ghost" onClick={() => onUseResponse?.(sr.successful_response)}>
                        Reuse Response
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
