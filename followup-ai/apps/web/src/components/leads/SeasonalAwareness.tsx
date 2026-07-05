import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface SeasonalAwarenessProps { leadId: string }

export function SeasonalAwareness({ leadId }: SeasonalAwarenessProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['seasonal', leadId],
    queryFn: () => LemmaClient.getSeasonalAwareness(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-16 w-full" />
  if (!data) return null
  if (!data.is_stalled) return null

  const reasonEmoji: Record<string, string> = { holiday: '🎉', weekend: '📅', end_of_month: '📊', unknown: '❓' }

  return (
    <Card className="p-3 border-[#F59E0B]/20 bg-[#F59E0B]/5">
      <div className="flex items-center gap-2">
        <span className="text-sm">{reasonEmoji[data.reason || 'unknown']}</span>
        <div className="flex-1">
          <p className="text-xs font-medium text-[#F59E0B]">Lead stalled due to {data.reason?.replace('_', ' ')}</p>
          <p className="text-[10px] text-[#78716C]">
            Went silent: {data.stalled_since ? new Date(data.stalled_since).toLocaleDateString() : 'unknown'}
            {data.recommended_resurface_date && ` · Resurface: ${new Date(data.recommended_resurface_date).toLocaleDateString()}`}
          </p>
        </div>
      </div>
    </Card>
  )
}
