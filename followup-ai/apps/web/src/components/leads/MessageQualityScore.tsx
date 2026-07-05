import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'

interface MessageQualityScoreProps {
  leadId: string
  message: string
  draft?: string
}

export function MessageQualityScore({ leadId, message }: MessageQualityScoreProps) {
  const { data } = useQuery({
    queryKey: ['messageQuality', leadId, message],
    queryFn: () => LemmaClient.checkMessageQuality(leadId, message),
    enabled: !!leadId && message.length > 10,
  })

  if (!data || message.length <= 10) return null

  const scoreColor = data.score >= 70 ? 'text-[#16A34A]' : data.score >= 40 ? 'text-[#F59E0B]' : 'text-[#DC2626]'
  const issues: string[] = []
  if (data.too_long) issues.push('Too long')
  if (data.too_pushy) issues.push('Too pushy')
  if (data.too_passive) issues.push('Too passive')

  return (
    <div className="mt-2 space-y-1">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-[#F5F5F4] dark:bg-[#292524] rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${scoreColor.replace('text-', 'bg-')}`} style={{ width: `${data.score}%` }} />
        </div>
        <span className={`text-xs font-medium ${scoreColor}`}>{data.score}/100</span>
      </div>
      {issues.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {issues.map((issue, i) => (
            <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#DC2626]/10 text-[#DC2626]">{issue}</span>
          ))}
        </div>
      )}
      {data.suggestions.length > 0 && (
        <div className="space-y-0.5">
          {data.suggestions.map((s, i) => (
            <p key={i} className="text-[10px] text-[#A8A29E]">💡 {s}</p>
          ))}
        </div>
      )}
    </div>
  )
}
