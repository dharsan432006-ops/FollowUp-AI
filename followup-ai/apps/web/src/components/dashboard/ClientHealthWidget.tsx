import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

const statusColors: Record<string, string> = {
  positive: 'bg-[#16A34A]',
  neutral: 'bg-[#F59E0B]',
  negative: 'bg-[#DC2626]',
}

export function ClientHealthWidget() {
  const { data, isLoading } = useQuery({
    queryKey: ['clientHealth'],
    queryFn: () => LemmaClient.getClientHealth(),
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />
  if (!data) return null

  const trendColor = data.trend === 'improving' ? 'text-[#16A34A]' : data.trend === 'declining' ? 'text-[#DC2626]' : 'text-[#78716C]'
  const scoreColor = data.score >= 70 ? 'text-[#16A34A]' : data.score >= 40 ? 'text-[#F59E0B]' : 'text-[#DC2626]'

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">❤️ Client Health Score</h3>
        <span className={`text-xs font-medium ${trendColor}`}>{data.trend}</span>
      </div>
      <div className="text-center mb-4">
        <p className={`text-4xl font-bold ${scoreColor}`}>{data.score}</p>
        <p className="text-xs text-[#78716C]">{data.repeat_purchase_likelihood}% repeat purchase likelihood</p>
      </div>
      <div className="space-y-2">
        {data.signals.map((s, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs w-28 text-[#78716C]">{s.name}</span>
            <div className="flex-1 h-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${statusColors[s.status] || statusColors.neutral}`} style={{ width: `${s.value}%` }} />
            </div>
            <span className="text-xs font-medium w-8 text-right text-[#1C1917] dark:text-[#FAFAF9]">{s.value}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#EA580C] font-medium mt-3 pt-2 border-t border-[#E7E5E4] dark:border-[#292524]">{data.recommendation}</p>
    </Card>
  )
}
