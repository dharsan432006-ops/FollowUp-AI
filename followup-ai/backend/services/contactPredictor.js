export function computeBestTimeToContact(activities) {
  const replyTimes = activities
    .filter(a => a.direction === 'incoming')
    .map(a => {
      const d = new Date(a.occurred_at || a.created_at)
      return { hour: d.getHours(), day: d.getDay(), timestamp: d.getTime() }
    })

  if (replyTimes.length < 2) {
    return {
      bestDay: 'Monday',
      bestHour: '10:00',
      confidence: 'low',
      dayDistribution: [0, 0, 0, 0, 0, 0, 0],
      hourDistribution: new Array(24).fill(0),
    }
  }

  const hourDistribution = new Array(24).fill(0)
  const dayDistribution = new Array(7).fill(0)
  let latencies = []

  for (const rt of replyTimes) {
    hourDistribution[rt.hour]++
    dayDistribution[rt.day]++
  }

  for (let i = 0; i < replyTimes.length - 1; i++) {
    const latency = replyTimes[i + 1].timestamp - replyTimes[i].timestamp
    if (latency > 0 && latency < 86400000 * 7) latencies.push(latency)
  }

  const avgLatency = latencies.length > 0
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length / 3600000)
    : 0

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const bestDayIdx = dayDistribution.indexOf(Math.max(...dayDistribution))
  const bestHour = hourDistribution.indexOf(Math.max(...hourDistribution))

  const confidence = replyTimes.length >= 10 ? 'high' : replyTimes.length >= 5 ? 'medium' : 'low'

  return {
    bestDay: dayNames[bestDayIdx],
    bestHour: `${bestHour.toString().padStart(2, '0')}:00`,
    confidence,
    dayDistribution,
    hourDistribution,
    averageResponseLatencyHours: avgLatency,
    dataPoints: replyTimes.length,
  }
}
