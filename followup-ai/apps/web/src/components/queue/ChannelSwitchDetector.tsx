import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface ChannelSwitchDetectorProps { leadId: string }

export function ChannelSwitchDetector({ leadId }: ChannelSwitchDetectorProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['channelSwitch', leadId],
    queryFn: () => LemmaClient.detectChannelSwitch(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-24 w-full" />
  if (!data || !data.alternative_channels.length) return null

  return (
    <Card className="p-4 border-[#3B82F6]/20">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm">📡</span>
        <h4 className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">Channel Switch Detected</h4>
      </div>
      <p className="text-xs text-[#78716C] mb-2">
        {data.lead_name} went silent on {data.primary_channel} ({data.silent_days} days).
        Try reaching via: {data.alternative_channels.join(', ')}.
      </p>
      {data.last_activity.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {data.last_activity.map((a, i) => (
            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F5F4] dark:bg-[#292524] text-[#78716C]">
              {a.channel}: {new Date(a.timestamp).toLocaleDateString()}
            </span>
          ))}
        </div>
      )}
    </Card>
  )
}
