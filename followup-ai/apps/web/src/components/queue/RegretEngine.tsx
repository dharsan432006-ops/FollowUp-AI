import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAtRiskLeads } from '../../hooks/usePriorityQueue'
import { Card } from '../ui/Card'

const regretLabels: Record<string, string> = {
  unanswered_question: 'Unanswered question — lead waiting for reply',
  missed_promise: 'Missed promised deadline — trust eroding',
  silent_too_long: 'No response in over 5 days — interest fading',
  cold_lead_risk: 'Very early stage with no follow-up — likely to ghost',
}

export function RegretEngine() {
  const { data: atRisk, isLoading } = useAtRiskLeads()

  if (isLoading) {
    return (
      <div className="bg-[#DC2626]/5 border border-[#DC2626]/20 rounded-xl p-4 animate-pulse">
        <div className="h-5 w-40 bg-[#DC2626]/10 rounded mb-3" />
        <div className="h-4 w-full bg-[#DC2626]/10 rounded" />
      </div>
    )
  }

  if (!atRisk || atRisk.length === 0) return null

  const riskColors = {
    high: { bg: 'bg-[#DC2626]/5', border: 'border-[#DC2626]/30', text: 'text-[#DC2626]', dot: 'bg-[#DC2626]' },
    medium: { bg: 'bg-[#F59E0B]/5', border: 'border-[#F59E0B]/25', text: 'text-[#F59E0B]', dot: 'bg-[#F59E0B]' },
    low: { bg: 'bg-[#78716C]/5', border: 'border-[#78716C]/20', text: 'text-[#78716C]', dot: 'bg-[#78716C]' },
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-[#DC2626]">At Risk</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#DC2626]/10 text-[#DC2626] font-medium">
          {atRisk.length} lead{atRisk.length !== 1 ? 's' : ''}
        </span>
        <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">
          — You're about to lose {atRisk.filter(r => r.risk_level === 'high').length > 0 ? 'these leads' : 'this lead'}
        </span>
      </div>
      <AnimatePresence>
        {atRisk.map((item, index) => {
          const colors = riskColors[item.risk_level]
          return (
            <motion.div
              key={item.lead.id}
              layout
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, x: -20, height: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Link to={`/leads/${item.lead.id}`} className="block group">
                <Card className={`${colors.bg} ${colors.border} p-3.5 hover:shadow-sm transition-all duration-200`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full ${colors.dot} mt-1.5 shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] group-hover:text-[#EA580C] transition-colors duration-150">
                          {item.lead.name}
                        </span>
                        <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">{item.lead.business}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${colors.text} ${colors.bg}`}>
                          {item.risk_level}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {item.reasons.map((reason) => (
                          <span key={reason} className="text-[11px] text-[#DC2626]/80 dark:text-[#DC2626]/70">
                            ⚠ {regretLabels[reason] || reason.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
