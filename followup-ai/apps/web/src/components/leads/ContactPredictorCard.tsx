import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface ContactPredictorCardProps { leadId: string }

export function ContactPredictorCard({ leadId }: ContactPredictorCardProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['contactPredictor', leadId],
    queryFn: () => LemmaClient.getContactPredictor(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data || data.dataPoints < 2) return null

  const { bestDay, bestHour, confidence, dayDistribution, hourDistribution, averageResponseLatencyHours, dataPoints } = data
  const maxDay = Math.max(...dayDistribution, 1)
  const maxHour = Math.max(...hourDistribution, 1)

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Best Time to Contact</h3>
        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
          confidence === 'high' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
          confidence === 'medium' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
          'bg-[#78716C]/10 text-[#78716C]'
        }`}>{confidence}</span>
      </div>
      <div className="text-center mb-3">
        <p className="text-2xl font-bold text-[#EA580C]">{bestDay} at {bestHour}</p>
        <p className="text-xs text-[#78716C]">Based on {dataPoints} data points · Avg reply in {averageResponseLatencyHours}h</p>
      </div>
      <div className="space-y-2">
        <div>
          <p className="text-xs font-medium text-[#78716C] mb-1">By Day</p>
          <div className="flex gap-1 items-end h-10">
            {dayDistribution.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                <div className="w-full rounded-t-sm transition-all" style={{ height: `${(v / maxDay) * 100}%`, backgroundColor: dayNames[i] === bestDay ? '#EA580C' : '#E7E5E4' }} />
                <span className="text-[9px] text-[#78716C]">{dayNames[i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-[#78716C] mb-1">By Hour</p>
          <div className="flex gap-0.5 items-end h-8">
            {hourDistribution.map((v, i) => (
              <div key={i} className="flex-1 rounded-t-sm transition-all" style={{
                height: `${(v / maxHour) * 100}%`,
                backgroundColor: i === parseInt(bestHour) ? '#EA580C' : v > 0 ? '#F5F5F4' : '#F5F5F4',
                opacity: v > 0 ? 0.7 : 0.2,
              }} title={`${i}:00 - ${v} replies`} />
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
