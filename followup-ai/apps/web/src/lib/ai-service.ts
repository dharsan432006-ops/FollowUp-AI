import { callLLM, buildConversationHistory, parseJSON } from './ai-provider'
import type { Lead, LeadStage, Activity, LeadPromise } from './types'

function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

function getLeadContext(lead: Lead, activities: Activity[], promises: LeadPromise[]) {
  return {
    name: lead.name,
    business: lead.business,
    stage: lead.stage,
    score: lead.score,
    summary: lead.aiSummary || 'No summary yet',
    lastContacted: lead.lastContact,
    conversationHistory: buildConversationHistory(activities),
    openPromises: promises
      .filter((p) => p.status !== 'completed')
      .map((p) => `- "${p.content}" (due: ${p.dueDate ? new Date(p.dueDate).toLocaleDateString() : 'no date'})`)
      .join('\n'),
  }
}

async function aiCall<T>(
  systemPrompt: string,
  userPrompt: string,
  fallback: () => T,
): Promise<T> {
  try {
    const raw = await callLLM(systemPrompt, userPrompt)
    const parsed = parseJSON<T>(raw)
    if (parsed) return parsed
    return fallback()
  } catch (e: any) {
    console.warn('AI call failed, using fallback:', e)
    return fallback()
  }
}

export interface SummarizationResult {
  summary: string
  sentiment: 'positive' | 'neutral' | 'negative'
  stage_suggestion: LeadStage | null
}

export async function summarizeConversation(
  lead: Lead,
  activities: Activity[],
  promises: LeadPromise[],
): Promise<SummarizationResult> {
  const ctx = getLeadContext(lead, activities, promises)
  return aiCall<SummarizationResult>(
    `You are summarizing a sales conversation for a CRM. Respond in JSON with keys: summary (2-3 sentences covering current status, what the lead wants, and what's been promised), sentiment ("positive"/"neutral"/"negative"), stage_suggestion (one of: new/contacted/interested/negotiating/won/lost or null).`,
    `Conversation:\n${ctx.conversationHistory}\n\nLead: ${ctx.name}, Stage: ${ctx.stage}, Score: ${ctx.score}`,
    () => ({
      summary: `${lead.name} from ${lead.business} is currently in the "${lead.stage}" stage. Last interaction shows ${lead.score} engagement level.`,
      sentiment: lead.score === 'hot' ? 'positive' : 'neutral',
      stage_suggestion: null,
    }),
  )
}

export interface PromiseExtractionResult {
  promises: Array<{ made_by: 'me' | 'them'; text: string; due_date: string | null }>
}

export async function extractPromises(
  lead: Lead,
  activities: Activity[],
): Promise<PromiseExtractionResult> {
  const ctx = getLeadContext(lead, activities, [])
  return aiCall<PromiseExtractionResult>(
    `Extract commitments/promises from this sales conversation. Respond in JSON: { "promises": [{ "made_by": "me"|"them", "text": string, "due_date": "YYYY-MM-DD"|null }] }. Convert relative dates to absolute using today's date: ${todayISO()}.`,
    `Conversation:\n${ctx.conversationHistory}`,
    () => ({
      promises: activities
        .filter((a) => {
          const lower = a.content.toLowerCase()
          return lower.includes('send') || lower.includes('will') || lower.includes('promise') || lower.includes('get back') || lower.includes('follow up')
        })
        .slice(0, 3)
        .map((a) => ({
          made_by: (a.actor === 'You' ? 'me' : 'them') as 'me' | 'them',
          text: a.content.length > 80 ? a.content.substring(0, 80) + '...' : a.content,
          due_date: null,
        })),
    }),
  )
}

export interface NextActionResult {
  next_action: string
  urgency: 'high' | 'medium' | 'low'
  reason: string
}

export async function recommendNextAction(
  lead: Lead,
  activities: Activity[],
  promises: LeadPromise[],
): Promise<NextActionResult> {
  const ctx = getLeadContext(lead, activities, promises)
  return aiCall<NextActionResult>(
    `You recommend the single best next action for a sales lead. Respond in JSON: { "next_action": string (specific/actionable, NOT "follow up"), "urgency": "high"|"medium"|"low", "reason": string }.`,
    `Lead: ${ctx.name}\nStage: ${ctx.stage}\nLast contact: ${ctx.lastContacted}\nSummary: ${ctx.summary}\nOpen promises:\n${ctx.openPromises}\nConversation:\n${ctx.conversationHistory}`,
    () => {
      const overdue = promises.filter((p) => p.status === 'overdue')
      if (overdue.length > 0) {
        return { next_action: overdue[0].content, urgency: 'high', reason: `Overdue promise: "${overdue[0].content}"` }
      }
      if (lead.stage === 'new') {
        return { next_action: `Send introduction email to ${lead.name}`, urgency: 'high', reason: 'New lead — respond while interest is fresh' }
      }
      if (lead.stage === 'interested') {
        return { next_action: `Schedule a demo call with ${lead.name}`, urgency: 'medium', reason: 'Lead has shown interest, move them forward' }
      }
      if (lead.stage === 'negotiating') {
        return { next_action: `Follow up on contract status with ${lead.name}`, urgency: 'high', reason: 'Deal is in final stage — keep momentum' }
      }
      return { next_action: `Check in with ${lead.name}`, urgency: 'low', reason: 'Regular touchpoint' }
    },
  )
}

export interface DraftReplyResult {
  draft: string
}

export async function draftReply(
  lead: Lead,
  activities: Activity[],
  nextAction: string,
): Promise<DraftReplyResult> {
  const ctx = getLeadContext(lead, activities, [])
  return aiCall<DraftReplyResult>(
    `Draft a follow-up message in the same tone as the user's previous messages. Keep it under 80 words, no generic filler. Respond in JSON: { "draft": string }.`,
    `Conversation history:\n${ctx.conversationHistory}\n\nGoal: ${nextAction}\n\nTone reference (user's messages in the conversation above).`,
    () => {
      const channel = lead.channel || 'email'
      const greeting = channel === 'email' ? 'Dear' : 'Hi'
      return { draft: `${greeting} ${lead.name}, just following up on our previous conversation. I have the information you requested ready. Let me know if you'd like to discuss further.\n\nBest regards` }
    },
  )
}

export interface LeadScoreResult {
  score_value: number
  score_label: 'hot' | 'warm' | 'cold'
  reason: string
}

export async function scoreLead(
  lead: Lead,
  activities: Activity[],
): Promise<LeadScoreResult> {
  const daysSinceContact = lead.lastContact
    ? Math.floor((Date.now() - new Date(lead.lastContact).getTime()) / 86400000)
    : 999
  return aiCall<LeadScoreResult>(
    `Score this lead as hot/warm/cold. Respond in JSON: { "score_value": 0-100, "score_label": "hot"|"warm"|"cold", "reason": string }. Rules: lost=0, won=100, >7d no contact = -20, positive sentiment = +20, negative = -25, interest keywords (+15 each), objection keywords (-25 each). hot>=70, warm 30-70, cold<30.`,
    `Lead: ${lead.name}\nStage: ${lead.stage}\nDays since contact: ${daysSinceContact}\nRecent activity:\n${buildConversationHistory(activities, 5)}`,
    () => {
      let score = 50
      if (lead.stage === 'won') return { score_value: 100, score_label: 'hot', reason: 'Deal won' }
      if (lead.stage === 'lost') return { score_value: 0, score_label: 'cold', reason: 'Deal lost' }
      if (daysSinceContact > 14) score -= 30
      else if (daysSinceContact > 7) score -= 15
      else score += 10
      if (lead.stage === 'interested' || lead.stage === 'negotiating') score += 20
      if (lead.stage === 'new') score += 5
      const label = score >= 70 ? 'hot' : score >= 30 ? 'warm' : 'cold' as const
      return { score_value: Math.max(0, Math.min(100, score)), score_label: label, reason: `Stage: ${lead.stage}, last contact: ${daysSinceContact}d ago` }
    },
  )
}

export interface PriorityRankingResult {
  ranked_leads: Array<{
    lead_id: string
    lead_name: string
    reason: string
    priority: 'high' | 'medium' | 'low'
  }>
}

export async function rankFollowups(
  leads: Lead[],
  allPromises: LeadPromise[],
): Promise<PriorityRankingResult> {
  const activeLeads = leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost')
  return aiCall<PriorityRankingResult>(
    `Rank these leads by follow-up urgency. Respond in JSON: { "ranked_leads": [{ "lead_id": string, "lead_name": string, "reason": string (specific!), "priority": "high"|"medium"|"low" }] }. High = overdue promises or ghosted >7d.`,
    activeLeads
      .map((l) => {
        const promises = allPromises
          .filter((p) => p.leadId === l.id && p.status !== 'completed')
          .map((p) => p.content)
        return `${l.id}|${l.name}|stage=${l.stage}|score=${l.score}|last=${l.lastContact}|promises=[${promises.join('; ')}]`
      })
      .join('\n'),
    () => {
      const ranked = activeLeads
        .map((l) => {
          const daysSince = l.lastContact ? Math.floor((Date.now() - new Date(l.lastContact).getTime()) / 86400000) : 99
          let priority: 'high' | 'medium' | 'low' = 'low'
          let reason = ''
          if (daysSince > 7) {
            priority = 'high'
            reason = `No reply in ${daysSince} days — send a re-engagement message`
          } else if (daysSince > 3) {
            priority = 'medium'
            reason = `Follow up on ${l.stage} stage conversation`
          } else {
            priority = 'low'
            reason = `Recently contacted — waiting for response`
          }
          if (l.score === 'hot' && priority === 'low') { priority = 'medium'; reason = 'Hot lead — keep engagement warm' }
          return { lead_id: l.id, lead_name: l.name, reason, priority }
        })
        .sort((a, b) => { const p = { high: 0, medium: 1, low: 2 }; return p[a.priority] - p[b.priority] })
      return { ranked_leads: ranked }
    },
  )
}

export interface MeetingParseResult {
  action_items: Array<{ text: string; owner: 'me' | 'them'; due_date: string | null }>
}

export async function parseMeetingNotes(rawNotes: string): Promise<MeetingParseResult> {
  return aiCall<MeetingParseResult>(
    `Convert meeting notes into action items. Respond in JSON: { "action_items": [{ "text": string, "owner": "me"|"them", "due_date": "YYYY-MM-DD"|null }] }. Be specific.`,
    `Notes:\n${rawNotes}`,
    () => ({
      action_items: rawNotes.split('\n').filter((l) => l.trim().length > 10).slice(0, 5).map((l) => ({
        text: l.length > 80 ? l.substring(0, 80) + '...' : l,
        owner: l.toLowerCase().includes('send') || l.toLowerCase().includes('prepare') || l.toLowerCase().includes('follow') ? 'me' as const : 'them' as const,
        due_date: null,
      })),
    }),
  )
}

export interface IntentClassificationResult {
  intent: string
}

export async function classifyIntent(messageText: string): Promise<IntentClassificationResult> {
  return aiCall<IntentClassificationResult>(
    `Classify this message's intent. Respond in JSON: { "intent": "interested"|"objection"|"scheduling"|"pricing_question"|"ghosting"|"complaint"|"positive_signal"|"neutral" }.`,
    `Message: ${messageText}`,
    () => {
      const lower = messageText.toLowerCase()
      if (lower.includes('price') || lower.includes('cost') || lower.includes('pricing') || lower.includes('budget')) return { intent: 'pricing_question' }
      if (lower.includes('interested') || lower.includes('let\'s') || lower.includes('start') || lower.includes('sign up')) return { intent: 'interested' }
      if (lower.includes('schedule') || lower.includes('meet') || lower.includes('call') || lower.includes('demo')) return { intent: 'scheduling' }
      if (lower.includes('too expensive') || lower.includes('not interested') || lower.includes('no budget')) return { intent: 'objection' }
      if (lower.includes('great') || lower.includes('perfect') || lower.includes('love')) return { intent: 'positive_signal' }
      return { intent: 'neutral' }
    },
  )
}

export interface ChatResult {
  response: string
  leadReferences: Array<{ name: string; id: string }>
}

export async function chatWithAssistant(
  message: string,
  leads: Lead[],
  promises: LeadPromise[],
  conversationHistory: Array<{ role: string; content: string }>,
): Promise<ChatResult> {
  const systemPrompt = `You are FollowUp AI's CRM assistant. You help users understand their sales pipeline.
You have access to these leads:
${leads
  .filter((l) => l.stage !== 'won' && l.stage !== 'lost')
  .map((l) => `- ${l.name} (${l.business}): stage=${l.stage}, score=${l.score}, last contacted=${l.lastContact ? new Date(l.lastContact).toLocaleDateString() : 'never'}`)
  .join('\n')}

Open promises:
${promises
  .filter((p) => p.status !== 'completed')
  .map((p) => `- ${p.content} (lead: ${leads.find((l) => l.id === p.leadId)?.name || 'unknown'})`)
  .join('\n')}

Rules:
- Answer concisely and specifically.
- When referencing a lead, use their name.
- If asked "who should I follow up with today?", rank by urgency.
- Base answers on the data above — don't make things up.`

  return aiCall<ChatResult>(
    systemPrompt,
    `User: ${message}\n\nRecent conversation:\n${conversationHistory.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n')}`,
    () => {
      const lower = message.toLowerCase()
      const activeLeads = leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost')
      if (lower.includes('follow up') || lower.includes('today')) {
        const ranked = activeLeads
          .map((l) => {
            const daysSince = l.lastContact ? Math.floor((Date.now() - new Date(l.lastContact).getTime()) / 86400000) : 99
            let priority: 'high' | 'medium' | 'low' = 'low'
            let reason = ''
            if (daysSince > 7) { priority = 'high'; reason = `No reply in ${daysSince} days` }
            else if (daysSince > 3) { priority = 'medium'; reason = `Follow up on ${l.stage} stage` }
            else { priority = 'low'; reason = 'Recently contacted' }
            return { lead_id: l.id, lead_name: l.name, reason, priority }
          })
          .sort((a, b) => ({ high: 0, medium: 1, low: 2 })[a.priority] - ({ high: 0, medium: 1, low: 2 })[b.priority])
        return {
          response: `Here's who needs your attention:\n\n${ranked.filter(r => r.priority === 'high').map(r => `🔴 **${r.lead_name}** — ${r.reason}`).join('\n')}${ranked.filter(r => r.priority !== 'high').length ? '\n\n' + ranked.filter(r => r.priority !== 'high').map(r => `🟡 **${r.lead_name}** — ${r.reason}`).join('\n') : ''}`,
          leadReferences: ranked.map(r => ({ name: r.lead_name, id: r.lead_id })),
        }
      }
      if (lower.includes('ghost') || lower.includes('silent')) {
        const ghosted = activeLeads.filter(l => {
          const days = l.lastContact ? Math.floor((Date.now() - new Date(l.lastContact).getTime()) / 86400000) : 99
          return days > 7
        })
        return {
          response: ghosted.length > 0 ? `Ghosted leads:\n${ghosted.map(l => `👻 **${l.name}** — last contact ${new Date(l.lastContact!).toLocaleDateString()}`).join('\n')}` : 'No ghosted leads right now.',
          leadReferences: ghosted.map(l => ({ name: l.name, id: l.id })),
        }
      }
      return {
        response: `I can help you with:\n- Who to follow up with today\n- Ghosted leads\n- Overdue promises\n- Specific lead details\n\nWhat would you like to know?`,
        leadReferences: [],
      }
    },
  )
}
