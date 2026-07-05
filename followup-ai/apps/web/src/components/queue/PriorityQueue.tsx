import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { StageBadge } from '../ui/Badge'
import { usePriorityQueue } from '../../hooks/usePriorityQueue'
import type { Lead } from '../../lib/types'
import { WhatsAppParser } from './WhatsAppParser'
import { RegretEngine } from './RegretEngine'

const reasonConfig: Record<string, { label: string; color: string }> = {
  contacted_today: { label: 'Contacted today', color: 'bg-[#EA580C]/10 text-[#EA580C] border-[#EA580C]/20' },
  contacted_recently: { label: 'Recent contact', color: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20' },
  contacted_this_week: { label: 'Contacted this week', color: 'bg-[#78716C]/10 text-[#78716C] border-[#78716C]/20' },
  silent_2w: { label: 'Silent 2 weeks', color: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20' },
  silent_over_2w: { label: 'Silent over 2w', color: 'bg-[#DC2626]/20 text-[#DC2626] border-[#DC2626]/30' },
  positive_sentiment: { label: 'Positive sentiment', color: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20' },
  negative_sentiment: { label: 'Negative sentiment', color: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20' },
  lead_engaged_last: { label: 'Lead engaged last', color: 'bg-[#EA580C]/10 text-[#EA580C] border-[#EA580C]/20' },
  you_sent_last: { label: 'You sent last', color: 'bg-[#78716C]/10 text-[#78716C] border-[#78716C]/20' },
  missed_deadline: { label: 'Missed promise', color: 'bg-[#DC2626]/15 text-[#DC2626] border-[#DC2626]/25' },
  has_promise: { label: 'Has promise', color: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20' },
  deal_won: { label: 'Deal won', color: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20' },
  deal_lost: { label: 'Deal lost', color: 'bg-[#78716C]/10 text-[#78716C] border-[#78716C]/20' },
  low_rating_receptive: { label: 'Low rating → receptive', color: 'bg-[#EA580C]/10 text-[#EA580C] border-[#EA580C]/20' },
  instore_connection: { label: 'In-store lead', color: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20' },
}

function getStatusLine(lead: Lead): string {
  const days = lead.lastContact ? Math.floor((Date.now() - new Date(lead.lastContact).getTime()) / 86400000) : 0
  if (days === 0) return 'Contacted today'
  if (days === 1) return 'Contacted yesterday'
  if (days <= 3) return `Contacted ${days} days ago`
  if (days <= 7) return `Contacted ${days} days ago — follow up`
  return `Silent for ${days} days — at risk`
}

const channelIcon: Record<string, string> = {
  whatsapp: '💬',
  email: '✉️',
  call: '📞',
  instore: '🏪',
}

export function PriorityQueue() {
  const { data: leads, isLoading } = usePriorityQueue()
  const [, setParsingLead] = useState<Lead | null>(null)

  const queue = useMemo(() => {
    if (!leads) return []
    return [...leads].sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0))
  }, [leads])

  const scoreColor = (score: number) => {
    if (score >= 70) return 'text-[#DC2626]'
    if (score >= 35) return 'text-[#F59E0B]'
    return 'text-[#78716C]'
  }

  const scoreBg = (score: number) => {
    if (score >= 70) return 'bg-[#DC2626]/10'
    if (score >= 35) return 'bg-[#F59E0B]/10'
    return 'bg-[#78716C]/10'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Priority Queue</h1>
          <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-1">
            AI-scored leads ranked by follow-up urgency
          </p>
        </div>
        <WhatsAppParser onParsed={(lead) => setParsingLead(lead)} />
      </div>

      <RegretEngine />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-xl p-5 animate-pulse">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-40 bg-[#E7E5E4] dark:bg-[#292524] rounded" />
                  <div className="h-4 w-24 bg-[#E7E5E4] dark:bg-[#292524] rounded" />
                  <div className="h-3 w-56 bg-[#E7E5E4] dark:bg-[#292524] rounded" />
                </div>
                <div className="h-10 w-10 bg-[#E7E5E4] dark:bg-[#292524] rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : queue.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-[#78716C] dark:text-[#A8A29E]">No leads in queue. Import or paste a conversation to get started.</p>
        </Card>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-3">
            {queue.map((lead, index) => (
              <motion.div
                key={lead.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.97 }}
                transition={{ duration: 0.25, delay: index * 0.03, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Link to={`/leads/${lead.id}`} className="block group">
                  <Card className="p-5 hover:shadow-md hover:border-[#EA580C]/30 transition-all duration-200 ease-out">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full ${scoreBg(lead.priority_score || 0)} flex items-center justify-center shrink-0`}>
                        <span className={`text-sm font-bold ${scoreColor(lead.priority_score || 0)}`}>
                          {lead.priority_score}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] group-hover:text-[#EA580C] transition-colors duration-150">
                            {lead.name}
                          </h3>
                          {lead.channel && (
                            <span className="text-xs" title={lead.channel}>{channelIcon[lead.channel]}</span>
                          )}
                          <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">·</span>
                          <span className="text-sm text-[#78716C] dark:text-[#A8A29E]">{lead.business}</span>
                        </div>
                        <p className="text-xs text-[#A8A29E] mb-2">
                          {getStatusLine(lead)}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(lead.score_reasons || []).slice(0, 4).map((reason) => {
                            const cfg = reasonConfig[reason] || { label: reason.replace(/_/g, ' '), color: 'bg-[#78716C]/10 text-[#78716C] border-[#78716C]/20' }
                            return (
                              <span key={reason} className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${cfg.color}`}>
                                {cfg.label}
                              </span>
                            )
                          })}
                          {(lead.score_reasons?.length ?? 0) > 4 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full border border-[#78716C]/20 bg-[#78716C]/5 text-[#78716C] font-medium">
                              +{(lead.score_reasons?.length ?? 0) - 4}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <StageBadge stage={lead.stage} />
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  )
}
