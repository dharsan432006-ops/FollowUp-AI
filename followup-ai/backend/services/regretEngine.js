import { safeParse } from '../db.js'

export function findAtRiskLeads(leads) {
  const now = Date.now()
  return leads
    .filter(l => l.status !== 'won' && l.status !== 'lost')
    .map(lead => {
      const history = safeParse(lead.conversation_history, [])
      if (!Array.isArray(history)) history = []
      const lastContact = lead.last_contact_date ? new Date(lead.last_contact_date).getTime() : now
      const daysSinceContact = Math.floor((now - lastContact) / 86400000)
      const reasons = []

      const lastLeadMsg = [...history].reverse().find(m => m && m.sender === 'lead')
      if (lastLeadMsg && (lastLeadMsg.message || '').includes('?')) {
        if (daysSinceContact >= 2) {
          reasons.push('unanswered_question')
        }
      }

      if (lead.promised_deadline) {
        const deadline = new Date(lead.promised_deadline).getTime()
        if (deadline < now) {
          reasons.push('missed_promise')
        }
      }

      if (daysSinceContact > 5) {
        reasons.push('silent_too_long')
      }

      if (history.length <= 2 && daysSinceContact > 3) {
        reasons.push('cold_lead_risk')
      }

      return { lead, reasons, risk_level: reasons.length >= 2 ? 'high' : reasons.length === 1 ? 'medium' : 'low' }
    })
    .filter(item => item.reasons.length > 0)
    .sort((a, b) => {
      const r = { high: 0, medium: 1, low: 2 }
      return r[a.risk_level] - r[b.risk_level]
    })
}
