import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

export function CrossChannelMergePanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['crossChannelMatches'],
    queryFn: () => LemmaClient.getCrossChannelMatches(),
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data || data.length === 0) return null

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">🔄 Cross-Channel Identity Merge</h3>
        <span className="text-xs text-[#78716C]">{data.filter(m => m.status === 'suggested').length} suggestions</span>
      </div>
      <div className="space-y-3">
        {data.map((match) => (
          <div key={match.id} className="p-3 rounded-xl bg-[#F5F5F4] dark:bg-[#292524]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {match.primary_lead_id ? (
                  <Link to={`/leads/${match.primary_lead_id}`} className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] hover:text-[#EA580C]">{match.primary_name}</Link>
                ) : (
                  <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{match.primary_name}</span>
                )}
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  match.status === 'merged' ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#F59E0B]/10 text-[#F59E0B]'
                }`}>{match.status}</span>
              </div>
              <span className="text-xs text-[#78716C]">{match.confidence}% match</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {match.matched_channels.map((ch, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full border border-[#E7E5E4] dark:border-[#444] text-[#78716C]">
                  {ch.channel}: {ch.value}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
