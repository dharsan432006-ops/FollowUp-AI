import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { useLead } from '../../hooks/useLeads'
import { useActivities } from '../../hooks/useActivities'
import { usePromises } from '../../hooks/usePromises'
import { useNextAction } from '../../hooks/useAI'

interface NextActionCardProps {
  leadId: string
  onDraftReply: () => void
}

export function NextActionCard({ leadId: _leadId, onDraftReply }: NextActionCardProps) {
  const { data: lead } = useLead(_leadId)
  const { data: activities } = useActivities(_leadId)
  const { data: promises } = usePromises(_leadId)

  const { data: aiResult, isLoading } = useNextAction(
    lead || null,
    activities || [],
    promises || [],
  )

  const urgencyColor = aiResult?.urgency === 'high' ? '#DC2626' : aiResult?.urgency === 'medium' ? '#F59E0B' : '#78716C'

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-[#16A34A]/10 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-[#16A34A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Suggested Next Action</h3>
      </div>
      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-12 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg" />
          <div className="h-9 bg-[#EA580C]/20 rounded-lg" />
        </div>
      ) : (
        <>
          <div className="bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-3 mb-3" style={{ borderLeft: `3px solid ${urgencyColor}` }}>
            <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{aiResult?.next_action || 'Add conversation data to get AI-powered suggestions'}</p>
            {aiResult?.reason && (
              <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">{aiResult.reason}</p>
            )}
          </div>
          <Button variant="primary" size="sm" className="w-full" onClick={onDraftReply} disabled={!aiResult?.next_action}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Draft Reply
          </Button>
        </>
      )}
    </Card>
  )
}
