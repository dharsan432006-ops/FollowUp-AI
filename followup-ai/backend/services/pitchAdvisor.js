import { safeParse } from '../db.js'

const channelTone = {
  whatsapp: { tone: 'casual', maxLength: 200, emoji: 'moderate', greeting: 'Hey' },
  email: { tone: 'formal', maxLength: 400, emoji: 'none', greeting: 'Dear' },
  call: { tone: 'conversational', maxLength: 150, emoji: 'none', greeting: 'Hi' },
  instore: { tone: 'friendly', maxLength: 100, emoji: 'minimal', greeting: 'Hey' },
}

export function generatePitch(lead) {
  const channel = lead.channel || 'email'
  const config = channelTone[channel] || channelTone.email
  const history = safeParse(lead.conversation_history, [])
  if (!Array.isArray(history)) history = []
  const lastMsg = history[history.length - 1]
  const daysSince = lead.last_contact_date
    ? Math.floor((Date.now() - new Date(lead.last_contact_date).getTime()) / 86400000)
    : 0

  // Determine action type
  let actionType = 'follow_up'
  let justification = ''

  if (lead.promised_deadline && new Date(lead.promised_deadline).getTime() < Date.now()) {
    actionType = 'promise_reminder'
    justification = `You missed a promised deadline (${lead.promised_action || 'follow-up'}). Rebuild trust by acknowledging and resetting expectations.`
  } else if (daysSince > 7) {
    actionType = 're_engagement'
    justification = `No contact in ${daysSince} days. Re-engage with a value-add touchpoint, not a sales pitch.`
  } else if (daysSince > 3) {
    actionType = 'check_in'
    justification = `Last contact was ${daysSince} days ago. A friendly check-in keeps momentum without pressure.`
  } else {
    actionType = 'nurture'
    justification = 'Recently contacted. Share relevant insight or resource to continue building value.'
  }

  // Build draft
  let draft = ''
  if (actionType === 'promise_reminder') {
    draft = `${config.greeting} ${lead.name}, circling back on ${lead.promised_action || 'what we discussed'}. Want to reschedule? Happy to work around you.`
  } else if (actionType === 're_engagement') {
    draft = `${config.greeting} ${lead.name}, been a bit — came across [relevant_insight] and thought of you. No pressure, just sharing. How's ${lead.business_name || 'everything'} going?`
  } else if (actionType === 'check_in') {
    const lastTopic = lastMsg ? lastMsg.message.slice(0, 60) : 'our last chat'
    draft = `${config.greeting} ${lead.name}, following up on ${lastTopic}. Any updates on your end? Happy to help if needed.`
  } else {
    draft = `${config.greeting} ${lead.name}, wanted to share something I think you'll find useful. Let me know if you'd like to chat more about it.`
  }

  // Adjust formality
  if (config.tone === 'formal') {
    draft = draft.replace(/Hey/g, 'Dear').replace(/,/g, ', ').replace(/wanna/g, 'want to')
  }

  return {
    action_type: actionType,
    tone: config.tone,
    channel: channel,
    justification,
    draft,
  }
}
