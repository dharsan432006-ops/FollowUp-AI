import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Skeleton'
import { useState } from 'react'
import type { BulkFollowUpItem } from '../../lib/types'

export function BulkFollowUps() {
  const [daysThreshold, setDaysThreshold] = useState(3)
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['bulkFollowUps', daysThreshold],
    queryFn: () => LemmaClient.getBulkFollowUps(daysThreshold),
  })
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)

  if (isLoading) return <Skeleton className="h-32 w-full" />

  const items: BulkFollowUpItem[] = data || []

  if (items.length === 0) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-[#16A34A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] text-sm">All Caught Up</h3>
        </div>
        <p className="text-xs text-[#78716C]">No leads need bulk follow-up right now.</p>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Bulk Follow-Ups</h3>
        <div className="flex items-center gap-2">
          <select
            value={daysThreshold}
            onChange={(e) => setDaysThreshold(Number(e.target.value))}
            className="px-2 py-1 text-xs rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917]"
          >
            <option value={1}>1+ day</option>
            <option value={3}>3+ days</option>
            <option value={7}>7+ days</option>
            <option value={14}>14+ days</option>
          </select>
          <Button variant="ghost" size="sm" onClick={() => refetch()}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </Button>
        </div>
      </div>
      <p className="text-xs text-[#78716C] mb-3">{items.length} lead(s) need follow-up</p>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={item.leadId} className="border border-[#E7E5E4] dark:border-[#292524] rounded-lg overflow-hidden">
            <button
              onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
              className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
                <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{item.leadName}</span>
              </div>
              <span className="text-xs text-[#78716C]">{item.lastContactDays}d since last contact</span>
            </button>
            {expandedIndex === i && (
              <div className="border-t border-[#E7E5E4] dark:border-[#292524] p-3 bg-[#F5F5F4]/50 dark:bg-[#292524]/50">
                <p className="text-xs text-[#78716C] mb-2">
                  <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">Draft:</span> {item.draftMessage}
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => {
                    navigator.clipboard.writeText(item.draftMessage)
                  }}>Copy Draft</Button>
                  <Button size="sm" variant="secondary" onClick={() => {
                    window.open(`/leads/${item.leadId}`, '_blank')
                  }}>Open Lead</Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
