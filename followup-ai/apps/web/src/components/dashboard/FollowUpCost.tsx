import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'

export function FollowUpCost() {
  const { data } = useQuery({
    queryKey: ['followupCost'],
    queryFn: () => LemmaClient.getFollowUpCost(),
  })

  if (!data) return null

  return (
    <Card className="p-5">
      <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-3">
        💸 Untouched Revenue at Risk
      </h3>
      <div className="text-center mb-4">
        <p className="text-3xl font-bold text-[#DC2626]">₹{data.total_revenue_at_risk.toLocaleString()}</p>
        <p className="text-sm text-[#78716C]">{data.leads_untouched} untouched leads · avg ₹{data.avg_deal_value.toLocaleString()} each</p>
      </div>
      <div className="space-y-2">
        {data.by_priority.map((p) => (
          <div key={p.priority} className="flex items-center gap-3">
            <span className="text-xs font-medium w-12 text-[#78716C] uppercase">{p.priority}</span>
            <div className="flex-1 h-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${(p.revenue / data.total_revenue_at_risk) * 100}%`, backgroundColor: p.color }} />
            </div>
            <span className="text-xs font-medium text-[#1C1917] dark:text-[#FAFAF9] w-20 text-right">₹{p.revenue.toLocaleString()}</span>
            <span className="text-xs text-[#78716C] w-6 text-right">×{p.count}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
