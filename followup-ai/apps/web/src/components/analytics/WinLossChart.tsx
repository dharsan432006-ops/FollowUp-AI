import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export function WinLossChart() {
  const { data, isLoading } = useQuery({
    queryKey: ['winLossBreakdown'],
    queryFn: () => LemmaClient.getWinLossBreakdown(),
  })

  if (isLoading) return <Skeleton className="h-48 w-full" />
  if (!data) return null

  return (
    <Card className="p-5">
      <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">📊 Win/Loss by Reason</h3>
      {data.total_lost > 0 ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data.by_reason.filter(r => r.count > 0)} layout="vertical" margin={{ left: 0, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
            <XAxis type="number" tick={{ fill: '#78716C', fontSize: 11 }} />
            <YAxis dataKey="reason" type="category" tick={{ fill: '#78716C', fontSize: 11 }} width={70} />
            <Tooltip formatter={(value: any) => `₹${Number(value).toLocaleString()}`} />
            <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
              {data.by_reason.filter(r => r.count > 0).map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-sm text-[#78716C] py-8 text-center">No lost deals yet. Keep it up!</p>
      )}
      {data.recommendation && (
        <p className="text-xs text-[#EA580C] font-medium mt-3 pt-3 border-t border-[#E7E5E4] dark:border-[#292524]">{data.recommendation}</p>
      )}
    </Card>
  )
}
