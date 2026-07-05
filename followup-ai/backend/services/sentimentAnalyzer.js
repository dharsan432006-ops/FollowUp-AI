const positiveWords = ['interested', 'great', 'yes', 'sure', 'let\'s', 'love', 'perfect', 'amazing', 'thanks', 'when', 'start', 'excited', 'wonderful', 'good', 'best', 'happy', 'glad', 'awesome', 'fantastic', 'beautiful', 'helpful', 'perfect', 'excellent', 'welcome']
const negativeWords = ['expensive', 'no', 'not', 'busy', 'maybe later', 'stop', 'unsubscribe', 'broke', 'too much', 'bad', 'terrible', 'awful', 'hate', 'worst', 'poor', 'horrible', 'disappointed', 'frustrated', 'useless', 'waste', 'annoyed', 'angry']

export function analyzeMessage(message) {
  const text = (message.message || message.content || '').toLowerCase()
  let score = 0
  let matches = { positive: [], negative: [] }

  for (const w of positiveWords) {
    if (text.includes(w)) { score += 2; matches.positive.push(w) }
  }
  for (const w of negativeWords) {
    if (text.includes(w)) { score -= 3; matches.negative.push(w) }
  }

  if (text.includes('?')) { score -= 1 }
  if (text.includes('!')) { score += 1 }
  if (text.length > 100) { score += 1 }
  if (text.length < 10 && text.length > 0) { score -= 1 }

  return { score: Math.max(-10, Math.min(10, score)), matches }
}

export function computeTimelineScores(activities) {
  const scores = activities
    .filter(a => a.type === 'message' || a.type === 'conversation')
    .map(a => {
      const result = analyzeMessage(a)
      return {
        activity_id: a.id,
        message: a.content,
        timestamp: a.occurred_at || a.created_at,
        score: result.score,
        matches: result.matches,
      }
    })
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  if (scores.length === 0) return { timeline: [], trend: 0, average: 0, momentum: 0, biggestPositive: null, biggestDrop: null }

  const average = scores.reduce((s, m) => s + m.score, 0) / scores.length

  let trend = 0
  if (scores.length >= 3) {
    const recent = scores.slice(-3)
    const older = scores.slice(0, 3)
    const recentAvg = recent.reduce((s, m) => s + m.score, 0) / recent.length
    const olderAvg = older.reduce((s, m) => s + m.score, 0) / older.length
    trend = recentAvg - olderAvg
  }

  let momentum = 0
  if (scores.length >= 2) {
    const lastTwo = scores.slice(-2)
    momentum = lastTwo[1].score - lastTwo[0].score
  }

  let biggestPositive = null
  let biggestDrop = null
  let maxScore = -Infinity
  for (const s of scores) {
    if (s.score > maxScore) { maxScore = s.score; biggestPositive = s }
  }
  if (scores.length >= 2) {
    let minDelta = 0
    for (let i = 1; i < scores.length; i++) {
      const delta = scores[i].score - scores[i - 1].score
      if (delta < minDelta) { minDelta = delta; biggestDrop = { from: scores[i - 1], to: scores[i], drop: delta } }
    }
  }

  return {
    timeline: scores,
    trend: Math.round(trend * 10) / 10,
    average: Math.round(average * 10) / 10,
    momentum: Math.round(momentum * 10) / 10,
    biggestPositive,
    biggestDrop,
  }
}
