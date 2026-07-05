import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface RelationshipStageBadgeProps { leadId: string }

const stageConfig: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  cold_outreach: { label: 'Cold Outreach', color: '#78716C', bg: 'bg-[#78716C]/10', emoji: '🧊' },
  exploring: { label: 'Exploring', color: '#3B82F6', bg: 'bg-[#3B82F6]/10', emoji: '🔍' },
  negotiating: { label: 'Negotiating', color: '#EA580C', bg: 'bg-[#EA580C]/10', emoji: '🤝' },
  near_close: { label: 'Near Close', color: '#16A34A', bg: 'bg-[#16A34A]/10', emoji: '🎯' },
  repeat_client: { label: 'Repeat Client', color: '#8B5CF6', bg: 'bg-[#8B5CF6]/10', emoji: '⭐' },
}

export function RelationshipStageBadge({ leadId }: RelationshipStageBadgeProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['relationshipStage', leadId],
    queryFn: () => LemmaClient.getRelationshipStage(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-16 w-full" />
  if (!data) return null

  const cfg = stageConfig[data.stage] || stageConfig.cold_outreach
  const confidenceColor = data.confidence >= 80 ? 'text-[#16A34A]' : data.confidence >= 60 ? 'text-[#F59E0B]' : 'text-[#78716C]'

  return (
    <Card className="p-3 flex items-center gap-3">
      <span className="text-xl">{cfg.emoji}</span>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg}`} style={{ color: cfg.color }}>{cfg.label}</span>
          <span className={`text-xs font-medium ${confidenceColor}`}>{data.confidence}% confidence</span>
        </div>
        <p className="text-xs text-[#78716C] mt-1">{data.recommended_tone}</p>
      </div>
    </Card>
  )
}
