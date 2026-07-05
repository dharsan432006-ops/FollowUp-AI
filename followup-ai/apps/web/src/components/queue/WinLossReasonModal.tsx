import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Button } from '../ui/Button'
import { useToast } from '../../store/useToast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface WinLossReasonModalProps {
  leadId: string
  leadName: string
  open: boolean
  onClose: () => void
}

const reasons = [
  { value: 'price', label: '💰 Price', desc: 'Too expensive or budget constraints' },
  { value: 'timing', label: '⏰ Timing', desc: 'Not the right time / delayed decision' },
  { value: 'competitor', label: '🏆 Competitor', desc: 'Chose a competitor' },
  { value: 'ghosted', label: '👻 Ghosted', desc: 'Went silent / stopped responding' },
  { value: 'other', label: '📝 Other', desc: 'Other reason' },
]

export function WinLossReasonModal({ leadId, leadName, open, onClose }: WinLossReasonModalProps) {
  const [selectedReason, setSelectedReason] = useState('')
  const [detail, setDetail] = useState('')
  const [lostRevenue, setLostRevenue] = useState(0)
  const { addToast } = useToast()
  const qc = useQueryClient()

  const { data: breakdown } = useQuery({
    queryKey: ['winLossBreakdown'],
    queryFn: () => LemmaClient.getWinLossBreakdown(),
  })

  const record = useMutation({
    mutationFn: () => LemmaClient.recordWinLoss({ leadId, reason: selectedReason, detail, lost_revenue: lostRevenue }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['winLossBreakdown'] })
      qc.invalidateQueries({ queryKey: ['leads'] })
      addToast('Loss reason recorded', 'success')
      onClose()
      setSelectedReason('')
      setDetail('')
      setLostRevenue(0)
    },
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-[#1C1917] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-[#E7E5E4] dark:border-[#292524]">
          <h2 className="text-lg font-bold text-[#1C1917] dark:text-[#FAFAF9]">Mark Deal as Lost</h2>
          <p className="text-sm text-[#78716C] mt-1">Why did {leadName} not convert?</p>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-2">
            {reasons.map((r) => (
              <button
                key={r.value}
                onClick={() => setSelectedReason(r.value)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedReason === r.value
                    ? 'border-[#EA580C] bg-[#EA580C]/5'
                    : 'border-[#E7E5E4] dark:border-[#292524] hover:border-[#EA580C]/30'
                }`}
              >
                <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{r.label}</p>
                <p className="text-xs text-[#78716C]">{r.desc}</p>
              </button>
            ))}
          </div>

          <div>
            <label className="text-xs font-medium text-[#78716C] block mb-1">Details (optional)</label>
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="w-full p-2.5 text-sm rounded-xl border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-[#1C1917] dark:text-[#FAFAF9] resize-none"
              rows={2}
              placeholder="Any additional notes..."
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#78716C] block mb-1">Lost Revenue (₹)</label>
            <input
              type="number"
              value={lostRevenue}
              onChange={(e) => setLostRevenue(Number(e.target.value))}
              className="w-full p-2.5 text-sm rounded-xl border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-[#1C1917] dark:text-[#FAFAF9]"
              placeholder="0"
            />
          </div>
        </div>

        <div className="p-6 pt-0">
          <Button
            className="w-full"
            disabled={!selectedReason || record.isPending}
            onClick={() => record.mutate()}
          >
            {record.isPending ? 'Recording...' : 'Record Loss Reason'}
          </Button>
        </div>

        {breakdown && breakdown.total_lost > 0 && (
          <div className="px-6 pb-6">
            <div className="border-t border-[#E7E5E4] dark:border-[#292524] pt-4">
              <h4 className="text-xs font-medium text-[#78716C] uppercase tracking-wider mb-3">Loss Reasons Breakdown</h4>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={breakdown.by_reason.filter(r => r.count > 0)} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis type="number" tick={{ fill: '#78716C', fontSize: 11 }} />
                  <YAxis dataKey="reason" type="category" tick={{ fill: '#78716C', fontSize: 11 }} width={60} />
                  <Tooltip />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                    {breakdown.by_reason.filter(r => r.count > 0).map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
