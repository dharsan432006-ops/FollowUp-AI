import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import type { Lead, ContactPredictorResult } from '../../lib/types'

interface BeforeAfterViewProps { lead: Lead }

export function BeforeAfterView({ lead }: BeforeAfterViewProps) {
  const { data: predictor, isLoading } = useQuery({
    queryKey: ['contactPredictor', lead.id],
    queryFn: () => LemmaClient.getContactPredictor(lead.id),
    enabled: !!lead.id,
  })

  if (isLoading) return <Skeleton className="h-24 w-full" />

  const hasPredictions = predictor && predictor.dataPoints >= 2

  const beforeItems = [
    { label: 'Last Contact', value: lead.lastContact ? new Date(lead.lastContact).toLocaleDateString() : 'Unknown' },
    { label: 'Stage', value: lead.stage },
    { label: 'Score', value: lead.score },
    { label: 'Priority Score', value: lead.priority_score?.toString() || '—' },
  ]

  const afterItems = hasPredictions ? [
    { label: 'Best Day', value: (predictor as ContactPredictorResult).bestDay, highlight: true },
    { label: 'Best Hour', value: (predictor as ContactPredictorResult).bestHour, highlight: true },
    { label: 'Conversion Prob.', value: lead.conversion_probability != null ? `${lead.conversion_probability}%` : '—', highlight: true },
    { label: 'Ghost Score', value: lead.ghost_score != null ? lead.ghost_score.toString() : '—', highlight: true },
  ] : []

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-4 h-4 text-[#EA580C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Deal DNA: Before vs After</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium text-[#78716C] uppercase tracking-wider mb-2">Before</p>
          <div className="space-y-1.5">
            {beforeItems.map((item) => (
              <div key={item.label} className="flex justify-between text-xs">
                <span className="text-[#78716C]">{item.label}</span>
                <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-[#EA580C] uppercase tracking-wider mb-2">After (AI Predictions)</p>
          {afterItems.length > 0 ? (
            <div className="space-y-1.5">
              {afterItems.map((item) => (
                <div key={item.label} className="flex justify-between text-xs">
                  <span className="text-[#78716C]">{item.label}</span>
                  <span className={`font-medium ${item.highlight ? 'text-[#EA580C]' : 'text-[#1C1917] dark:text-[#FAFAF9]'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#A8A29E]">Not enough data for predictions yet. Continue engaging with this lead to unlock insights.</p>
          )}
        </div>
      </div>
    </Card>
  )
}
