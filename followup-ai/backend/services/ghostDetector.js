import { safeParse } from '../db.js'

export function computeConversionProbability(lead) {
  const history = safeParse(lead.conversation_history, [])
  if (!Array.isArray(history)) history = []
  const maps = safeParse(lead.google_maps_data, {})
  const signals = safeParse(lead.enrichment_signals, [])
  const now = Date.now()
  const lastContact = lead.last_contact_date ? new Date(lead.last_contact_date).getTime() : now
  const daysSince = Math.floor((now - lastContact) / 86400000)

  let score = 50
  const factors = []

  if (daysSince <= 1) { score += 10; factors.push({ factor: 'Recent contact', impact: 'positive', detail: 'Contacted within 24h' }) }
  else if (daysSince <= 3) { score += 5; factors.push({ factor: 'Recent contact', impact: 'positive', detail: 'Contacted within 3 days' }) }
  else if (daysSince <= 7) { factors.push({ factor: 'Contact recency', impact: 'neutral', detail: 'Contacted within the week' }) }
  else if (daysSince <= 14) { score -= 10; factors.push({ factor: 'Stale contact', impact: 'negative', detail: `${daysSince} days since last contact` }) }
  else { score -= 20; factors.push({ factor: 'Very stale', impact: 'negative', detail: `${daysSince} days since last contact` }) }

  const replyTimes = []
  let unansweredCount = 0
  for (let i = 0; i < history.length - 1; i++) {
    const curr = new Date(history[i].timestamp || now).getTime()
    const next = new Date(history[i + 1].timestamp || now).getTime()
    if (history[i].sender === 'lead' && history[i + 1].sender === 'you') {
      replyTimes.push((next - curr) / 3600000)
    }
    if (history[i].sender === 'lead' && (history[i].message || '').includes('?')) {
      const hasReply = history.slice(i + 1).some(m => m.sender === 'you')
      if (!hasReply) unansweredCount++
    }
  }

  const avgReply = replyTimes.length > 0 ? replyTimes.reduce((a, b) => a + b, 0) / replyTimes.length : 0
  if (avgReply > 0 && avgReply < 24) { score += 10; factors.push({ factor: 'Fast reply speed', impact: 'positive', detail: `Average reply within ${Math.round(avgReply)}h` }) }
  else if (avgReply > 72) { score -= 8; factors.push({ factor: 'Slow reply speed', impact: 'negative', detail: `Average reply takes ${Math.round(avgReply)}h` }) }

  if (unansweredCount > 0) { score -= unansweredCount * 5; factors.push({ factor: 'Unanswered questions', impact: 'negative', detail: `${unansweredCount} question(s) left unanswered` }) }

  const positiveWords = ['interested', 'great', 'yes', 'sure', 'let\'s', 'love', 'perfect', 'amazing', 'thanks', 'when', 'start']
  const negativeWords = ['expensive', 'no', 'not', 'busy', 'maybe later', 'stop', 'unsubscribe', 'broke', 'too much']
  let sentimentScore = 0
  const recentMessages = history.slice(-10)
  for (const msg of recentMessages) {
    const text = (msg.message || '').toLowerCase()
    for (const w of positiveWords) { if (text.includes(w)) sentimentScore += 2 }
    for (const w of negativeWords) { if (text.includes(w)) sentimentScore -= 3 }
  }
  if (sentimentScore >= 5) { score += 12; factors.push({ factor: 'Positive sentiment', impact: 'positive', detail: 'Recent conversations show strong interest' }) }
  else if (sentimentScore <= -5) { score -= 15; factors.push({ factor: 'Negative sentiment', impact: 'negative', detail: 'Recent conversations show concerns' }) }

  if (lead.promised_deadline) {
    const deadline = new Date(lead.promised_deadline).getTime()
    if (deadline < now) { score -= 15; factors.push({ factor: 'Broken promise', impact: 'negative', detail: 'Missed a promised deadline' }) }
    else { score += 5; factors.push({ factor: 'Active promise', impact: 'positive', detail: 'Has an active commitment' }) }
  }

  const engagementCount = history.length
  if (engagementCount >= 10) { score += 8; factors.push({ factor: 'High engagement', impact: 'positive', detail: `${engagementCount} messages exchanged` }) }
  else if (engagementCount <= 2) { score -= 5; factors.push({ factor: 'Low engagement', impact: 'negative', detail: 'Very few messages exchanged' }) }

  if (maps.rating !== undefined) {
    if (maps.rating >= 4) { score += 5; factors.push({ factor: 'Strong Google rating', impact: 'positive', detail: `${maps.rating} stars` }) }
    else if (maps.rating < 3) { score -= 3; factors.push({ factor: 'Low Google rating', impact: 'negative', detail: `${maps.rating} stars` }) }
  }

  if (maps.review_count && maps.review_count > 50) { score += 3; factors.push({ factor: 'Established business', impact: 'positive', detail: `${maps.review_count} reviews` }) }

  let objectionCount = 0
  const objectionKeywords = ['expensive', 'budget', 'too much', 'not now', 'later', 'competitor', 'another vendor', 'no budget', 'not interested']
  for (const msg of history) {
    const text = (msg.message || '').toLowerCase()
    if (objectionKeywords.some(k => text.includes(k))) objectionCount++
  }
  if (objectionCount > 0) { score -= objectionCount * 3; factors.push({ factor: 'Objections raised', impact: 'negative', detail: `${objectionCount} objection(s) detected` }) }

  if (signals.length > 0) {
    for (const s of signals) {
      if (s.type === 'rating') { score += s.score || 0; factors.push({ factor: 'Google Maps rating', impact: s.score > 0 ? 'positive' : 'negative', detail: s.detail || '' }) }
    }
  }

  if (lead.is_ghosted) { score -= 15; factors.push({ factor: 'Ghosted lead', impact: 'negative', detail: 'Lead has gone silent' }) }

  score = Math.max(0, Math.min(100, score))

  const confidence = engagementCount >= 10 ? 'high' : engagementCount >= 4 ? 'medium' : 'low'

  return {
    probability: Math.round(score),
    confidence,
    factors: factors.slice(0, 8),
    ghost_score: 100 - score,
  }
}

export function computeGhostScore(lead) {
  const result = computeConversionProbability(lead)
  return result.ghost_score
}
