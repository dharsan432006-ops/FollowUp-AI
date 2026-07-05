import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { useLead, useUpdateLead } from '../../hooks/useLeads'
import { useActivities } from '../../hooks/useActivities'
import { usePromises } from '../../hooks/usePromises'
import { useSummarizeConversation } from '../../hooks/useAI'
import { useState } from 'react'

interface AISummaryCardProps {
  leadId: string
}

export function AISummaryCard({ leadId }: AISummaryCardProps) {
  const { data: lead } = useLead(leadId)
  const { data: activities } = useActivities(leadId)
  const { data: promises } = usePromises(leadId)
  const updateLead = useUpdateLead()
  const [regenerating, setRegenerating] = useState(false)

  const { data: aiResult, isLoading, refetch } = useSummarizeConversation(
    lead || null,
    activities || [],
    promises || [],
  )

  const handleRegenerate = async () => {
    setRegenerating(true)
    const result = await refetch()
    if (result.data?.summary && lead) {
      updateLead.mutate({ id: leadId, data: { aiSummary: result.data.summary } })
    }
    setRegenerating(false)
  }

  const isLoading_ = isLoading || regenerating
  const sentiment = aiResult?.sentiment

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${sentiment === 'positive' ? 'bg-[#16A34A]/10' : sentiment === 'negative' ? 'bg-[#DC2626]/10' : 'bg-[#EA580C]/10'}`}>
            <svg className={`w-3.5 h-3.5 ${sentiment === 'positive' ? 'text-[#16A34A]' : sentiment === 'negative' ? 'text-[#DC2626]' : 'text-[#EA580C]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">AI Summary</h3>
          {sentiment && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
              sentiment === 'positive' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
              sentiment === 'negative' ? 'bg-[#DC2626]/10 text-[#DC2626]' :
              'bg-[#F59E0B]/10 text-[#F59E0B]'
            }`}>
              {sentiment}
            </span>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={handleRegenerate} disabled={isLoading_}>
          <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isLoading_ ? 'Thinking...' : 'Regenerate'}
        </Button>
      </div>
      {isLoading_ ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-full" />
          <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-5/6" />
          <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-4/6" />
        </div>
      ) : (
        <p className="text-sm text-[#78716C] dark:text-[#A8A29E] leading-relaxed">
          {aiResult?.summary || lead?.aiSummary || 'No AI summary yet. Add activities to enable AI-powered summaries.'}
        </p>
      )}
    </Card>
  )
}
