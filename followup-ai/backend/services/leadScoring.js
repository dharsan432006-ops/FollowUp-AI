import { safeParse } from '../db.js'

export function computeLeadScore(lead) {
  const history = safeParse(lead.conversation_history, [])
  if (!Array.isArray(history)) history = []
  const now = Date.now()
  const lastContact = lead.last_contact_date ? new Date(lead.last_contact_date).getTime() : now
  const daysSinceContact = Math.floor((now - lastContact) / 86400000)
  const maps = safeParse(lead.google_maps_data, {})

  let score = 50
  const reasons = []

  if (lead.status === 'won') { return { priority_score: 100, status: 'won', score_reasons: ['deal_won'], days_since_contact: daysSinceContact } }
  if (lead.status === 'lost') { return { priority_score: 0, status: 'lost', score_reasons: ['deal_lost'], days_since_contact: daysSinceContact } }

  if (daysSinceContact <= 1) {
    score += 15
    reasons.push('contacted_today')
  } else if (daysSinceContact <= 3) {
    score += 10
    reasons.push('contacted_recently')
  } else if (daysSinceContact <= 7) {
    reasons.push('contacted_this_week')
  } else if (daysSinceContact <= 14) {
    score -= 15
    reasons.push('silent_2w')
  } else {
    score -= 30
    reasons.push('silent_over_2w')
  }

  const recentMessages = history.slice(-5)
  const positiveWords = ['interested', 'great', 'yes', 'sure', 'let\'s', 'love', 'perfect', 'amazing', 'thanks', 'when']
  const negativeWords = ['expensive', 'no', 'not', 'busy', 'maybe later', 'stop', 'unsubscribe', 'broke', 'too much']
  let sentimentScore = 0
  for (const msg of recentMessages) {
    const text = (msg.message || '').toLowerCase()
    for (const w of positiveWords) { if (text.includes(w)) sentimentScore += 3 }
    for (const w of negativeWords) { if (text.includes(w)) sentimentScore -= 4 }
  }
  if (sentimentScore >= 5) { score += 15; reasons.push('positive_sentiment') }
  else if (sentimentScore <= -5) { score -= 20; reasons.push('negative_sentiment') }
  else if (recentMessages.length > 0 && sentimentScore <= 0) { reasons.push('neutral_sentiment') }

  const lastMsg = history[history.length - 1]
  if (lastMsg && lastMsg.sender && lastMsg.sender.toLowerCase() === 'lead') {
    score += 10
    reasons.push('lead_engaged_last')
  } else if (lastMsg && lastMsg.sender && lastMsg.sender.toLowerCase() === 'you') {
    score -= 5
    reasons.push('you_sent_last')
  }

  if (lead.promised_deadline) {
    const deadline = new Date(lead.promised_deadline).getTime()
    if (deadline < now) {
      score -= 20
      reasons.push('missed_deadline')
    }
  }
  if (lead.promised_action) {
    score += 5
    reasons.push('has_promise')
  }

  const channelWeights = { whatsapp: 5, email: 0, call: 10, instore: 8 }
  score += channelWeights[lead.channel] || 0

  if (maps && maps.rating !== undefined) {
    if (maps.rating < 3.5) {
      score += 8
      reasons.push('low_rating_receptive')
    } else if (maps.rating >= 4.5) {
      score += 3
      reasons.push('high_rating_established')
    }
  }

  if (lead.priority_label === 'hot') score += 15
  else if (lead.priority_label === 'cold') score -= 15
  else if (lead.status === 'hot') score += 15
  else if (lead.status === 'cold') score -= 15

  score = Math.max(0, Math.min(100, score))

  const priorityLabel = score >= 70 ? 'hot' : score >= 35 ? 'warm' : 'cold'

  return {
    priority_score: Math.round(score),
    priority_label: priorityLabel,
    score_reasons: reasons,
    days_since_contact: daysSinceContact,
  }
}
