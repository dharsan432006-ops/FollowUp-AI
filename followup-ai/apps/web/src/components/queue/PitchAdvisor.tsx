import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { useLeads } from '../../hooks/useLeads'

const toneConfig = {
  casual: { label: 'Casual', color: 'text-[#16A34A] bg-[#16A34A]/10' },
  formal: { label: 'Formal', color: 'text-[#3B82F6] bg-[#3B82F6]/10' },
  conversational: { label: 'Conversational', color: 'text-[#F59E0B] bg-[#F59E0B]/10' },
  friendly: { label: 'Friendly', color: 'text-[#EA580C] bg-[#EA580C]/10' },
}

const actionDescriptions: Record<string, string> = {
  promise_reminder: 'Promise Reminder',
  re_engagement: 'Re-engagement',
  check_in: 'Check-in',
  nurture: 'Nurture',
}

function generateMockPitch(lead: any) {
  const channel = lead.channel || 'email'
  const configs: Record<string, any> = {
    whatsapp: { tone: 'casual', greeting: 'Hey' },
    email: { tone: 'formal', greeting: 'Dear' },
    call: { tone: 'conversational', greeting: 'Hi' },
    instore: { tone: 'friendly', greeting: 'Hey' },
  }
  const config = configs[channel] || configs.email
  const daysSince = lead.lastContact ? Math.floor((Date.now() - new Date(lead.lastContact).getTime()) / 86400000) : 0

  let actionType = 'follow_up'
  let justification = ''
  let draft = ''

  if (lead.promised_deadline && new Date(lead.promised_deadline).getTime() < Date.now()) {
    actionType = 'promise_reminder'
    justification = `You missed a promised deadline (${lead.promised_action || 'follow-up'}). Rebuild trust by acknowledging and resetting expectations.`
    draft = `${config.greeting} ${lead.name}, circling back on ${lead.promised_action || 'what we discussed'}. Want to reschedule? Happy to work around you.`
  } else if (daysSince > 7) {
    actionType = 're_engagement'
    justification = `No contact in ${daysSince} days. Re-engage with a value-add touchpoint, not a sales pitch.`
    draft = `${config.greeting} ${lead.name}, been a bit — came across something relevant and thought of you. No pressure, just sharing. How's ${lead.business || 'everything'} going?`
  } else if (daysSince > 3) {
    actionType = 'check_in'
    justification = `Last contact was ${daysSince} days ago. A friendly check-in keeps momentum without pressure.`
    const lastMsg = (lead.conversation_history || []).slice(-1)[0]
    const topic = lastMsg ? lastMsg.message.slice(0, 60) : 'our last chat'
    draft = `${config.greeting} ${lead.name}, following up on ${topic}. Any updates on your end? Happy to help.`
  } else {
    actionType = 'nurture'
    justification = 'Recently contacted. Share relevant insight or resource to continue building value.'
    draft = `${config.greeting} ${lead.name}, wanted to share something I think you'll find useful. Let me know if you'd like to chat more about it.`
  }

  if (config.tone === 'formal') {
    draft = draft.replace(/Hey/g, 'Dear').replace(/wanna/g, 'want to')
  }

  return { action_type: actionType, tone: config.tone, channel, justification, draft }
}

export function PitchAdvisor() {
  const { data: leads } = useLeads()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  const selected = selectedId ? leads?.find(l => l.id === selectedId) : null
  const pitch = selected ? generateMockPitch(selected) : null

  const activeLeads = (leads || []).filter(l => l.stage !== 'won' && l.stage !== 'lost')

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Pitch Advisor</h1>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F59E0B]/10 text-[#F59E0B]">Demo Data</span>
        </div>
        <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-1">
          Channel-aware follow-up drafts with AI reasoning
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-4 lg:col-span-1">
          <h2 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-3">Select a lead</h2>
          <div className="space-y-1">
            {activeLeads.map(lead => (
              <button
                key={lead.id}
                onClick={() => setSelectedId(lead.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-150 ${selectedId === lead.id ? 'bg-[#EA580C]/10 text-[#EA580C]' : 'text-[#78716C] dark:text-[#A8A29E] hover:bg-[#F5F5F4] dark:hover:bg-[#292524]'}`}
              >
                <span className="font-medium">{lead.name}</span>
                <span className="ml-2 text-xs opacity-60">{lead.business}</span>
              </button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!pitch ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="p-12 text-center">
                  <p className="text-[#78716C] dark:text-[#A8A29E]">Select a lead to generate a channel-aware follow-up draft.</p>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key={selectedId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Reasoning */}
                <Card className="p-4 border-[#EA580C]/20 bg-[#EA580C]/5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-[#78716C] dark:text-[#A8A29E]">Reasoning</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${toneConfig[pitch.tone as keyof typeof toneConfig]?.color || ''}`}>
                      {pitch.tone}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#78716C]/10 text-[#78716C] font-medium">
                      {pitch.channel}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EA580C]/10 text-[#EA580C] font-medium">
                      {actionDescriptions[pitch.action_type] || pitch.action_type}
                    </span>
                  </div>
                  <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9]">{pitch.justification}</p>
                </Card>

                {/* Draft */}
                <Card className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Draft</h3>
                    <Button
                      variant="secondary"
                      className="text-xs py-1 px-3"
                      onClick={() => handleCopy(pitch.draft)}
                    >
                      {copied === pitch.draft ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <div className="bg-[#F5F5F4] dark:bg-[#292524] rounded-xl p-4">
                    <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9] leading-relaxed whitespace-pre-wrap">
                      {pitch.draft}
                    </p>
                  </div>
                </Card>

                {/* Lead context */}
                {selected && (
                  <Card className="p-4">
                    <h3 className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider mb-2">Lead Context</h3>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <span className="text-[#78716C] dark:text-[#A8A29E] text-xs">Channel</span>
                        <p className="text-[#1C1917] dark:text-[#FAFAF9] font-medium capitalize">{selected.channel || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-[#78716C] dark:text-[#A8A29E] text-xs">Last Contact</span>
                        <p className="text-[#1C1917] dark:text-[#FAFAF9] font-medium">
                          {selected.lastContact ? new Date(selected.lastContact).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[#78716C] dark:text-[#A8A29E] text-xs">Score</span>
                        <p className="text-[#1C1917] dark:text-[#FAFAF9] font-medium">{selected.priority_score || selected.score}</p>
                      </div>
                    </div>
                  </Card>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
