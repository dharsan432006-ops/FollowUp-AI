import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

export function VoiceFingerprint() {
  const { data, isLoading } = useQuery({
    queryKey: ['voiceFingerprint'],
    queryFn: () => LemmaClient.getVoiceFingerprint(),
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data) return null

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">🗣 Founder Voice Fingerprint</h3>
        <span className="text-xs text-[#78716C]">{data.sample_count} samples</span>
      </div>
      <p className="text-sm text-[#78716C] mb-3 italic">"{data.style_summary}"</p>
      <div className="space-y-2">
        {data.traits.map((t, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs font-medium w-28 text-[#78716C]">{t.trait}</span>
            <div className="flex-1 h-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-[#EA580C]" style={{ width: `${t.score}%` }} />
            </div>
            <span className="text-xs text-[#1C1917] dark:text-[#FAFAF9] w-24 text-right">{t.value}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
