import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Skeleton'
import { useFollowUps, useUpdateFollowUp } from '../../hooks/useLeads'

const priorityColors = {
  high: 'bg-[#DC2626]',
  medium: 'bg-[#F59E0B]',
  low: 'bg-[#3B82F6]',
}

export function TodaysFollowups() {
  const { data: followups, isLoading } = useFollowUps()
  const updateFollowUp = useUpdateFollowUp()

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Today's Follow-ups</h2>
        <span className="text-xs text-[#78716C] dark:text-[#A8A29E] bg-[#F5F5F4] dark:bg-[#292524] px-2 py-1 rounded-full">
          AI-Ranked
        </span>
      </div>

      <div className="space-y-2">
        {(isLoading ? Array.from({ length: 3 }) : followups)?.map((item: any, i: number) => {
          if (isLoading) {
            return (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
                <Skeleton className="w-2 h-2 rounded-full" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-8 w-16 rounded-lg" />
              </div>
            )
          }
          return (
            <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors duration-150">
              <div className={`w-2 h-2 rounded-full shrink-0 ${priorityColors[item.priority as keyof typeof priorityColors]}`} />
              <div className="flex-1 min-w-0">
                <Link to={`/leads/${item.leadId}`} className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] hover:text-[#EA580C]">
                  {item.leadName}
                </Link>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] truncate">{item.reason}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" className="!px-2" title="Mark done" onClick={() => updateFollowUp.mutate({ id: item.id, data: { status: 'done' } })}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </Button>
                <Button variant="ghost" size="sm" className="!px-2" title="Snooze" onClick={() => {
                  const tomorrow = new Date(Date.now() + 86400000).toISOString()
                  updateFollowUp.mutate({ id: item.id, data: { dueDate: tomorrow } })
                }}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </Button>
              </div>
            </div>
          )
        })}
        {followups?.length === 0 && (
          <p className="text-sm text-[#A8A29E] text-center py-6">No follow-ups due today. Great job staying on top of things! 🎯</p>
        )}
      </div>
    </Card>
  )
}
