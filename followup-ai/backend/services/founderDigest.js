export function computeWeeklyDigest(leads, activities, followups, promises) {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay())
  weekStart.setHours(0, 0, 0, 0)

  const activeLeads = leads.filter(l => l.status !== 'won' && l.status !== 'lost')
  const wonThisWeek = leads.filter(l => {
    if (l.status !== 'won') return false
    const updated = new Date(l.updated_at || l.created_at)
    return updated >= weekStart
  })
  const lostThisWeek = leads.filter(l => {
    if (l.status !== 'lost') return false
    const updated = new Date(l.updated_at || l.created_at)
    return updated >= weekStart
  })

  const weekActivities = activities.filter(a => new Date(a.created_at) >= weekStart)
  const followupsCompleted = followups.filter(f => f.status === 'done' && new Date(f.updated_at || f.created_at) >= weekStart).length
  const repliesReceived = weekActivities.filter(a => a.direction === 'incoming').length
  const newLeadsThisWeek = leads.filter(l => new Date(l.created_at) >= weekStart).length

  const totalLeads = activeLeads.length + wonThisWeek.length + lostThisWeek.length
  const conversionRate = (wonThisWeek.length + lostThisWeek.length) > 0
    ? Math.round((wonThisWeek.length / (wonThisWeek.length + lostThisWeek.length)) * 100)
    : 0

  const revenueAtRisk = activeLeads
    .filter(l => l.deal_value && (l.is_ghosted || (l.last_contact_date && (Date.now() - new Date(l.last_contact_date).getTime()) / 86400000 > 7)))
    .reduce((sum, l) => sum + (l.deal_value || 0), 0)

  const revenueByStage = {}
  for (const l of activeLeads) {
    if (l.deal_value) {
      revenueByStage[l.status] = (revenueByStage[l.status] || 0) + l.deal_value
    }
  }

  const revenueByPriority = {}
  const scoreLabels = l => l.priority_score >= 70 ? 'hot' : l.priority_score >= 35 ? 'warm' : 'cold'
  for (const l of activeLeads) {
    if (l.deal_value) {
      const label = scoreLabels(l)
      revenueByPriority[label] = (revenueByPriority[label] || 0) + l.deal_value
    }
  }

  return {
    weekStart: weekStart.toISOString().split('T')[0],
    followupsCompleted,
    repliesReceived,
    newLeads: newLeadsThisWeek,
    conversionRate,
    wonDeals: wonThisWeek.length,
    lostDeals: lostThisWeek.length,
    activeLeads: activeLeads.length,
    revenueAtRisk,
    revenueByStage,
    revenueByPriority,
  }
}

export function computeDailyBriefing(leads, activities, followups, promises) {
  const now = Date.now()
  const activeLeads = leads.filter(l => l.status !== 'won' && l.status !== 'lost')

  const todayFollowUps = followups.filter(f => {
    if (f.status !== 'pending') return false
    const scheduled = new Date(f.scheduled_for)
    return scheduled.toDateString() === new Date().toDateString()
  })

  const needsAttention = activeLeads.filter(l => {
    if (!l.last_contact_date) return true
    const days = Math.floor((now - new Date(l.last_contact_date).getTime()) / 86400000)
    return days >= 3 || l.is_ghosted
  }).sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0))

  const likelyToConvert = activeLeads
    .filter(l => l.conversion_probability !== null && l.conversion_probability >= 60)
    .sort((a, b) => (b.conversion_probability || 0) - (a.conversion_probability || 0))

  const likelyToGoCold = activeLeads
    .filter(l => {
      if (!l.last_contact_date) return false
      const days = Math.floor((now - new Date(l.last_contact_date).getTime()) / 86400000)
      return days >= 5 && !l.is_ghosted
    })
    .sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0))

  const priorityLeads = activeLeads
    .filter(l => l.priority_score >= 70)
    .sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0))

  const summary = [
    `Today: ${todayFollowUps.length} follow-ups scheduled, ${needsAttention.length} leads need attention.`,
    `Priority: ${priorityLeads.length} hot leads — ${priorityLeads.slice(0, 3).map(l => l.name).join(', ')}${priorityLeads.length > 3 ? ` and ${priorityLeads.length - 3} more` : ''}.`,
    `Converting: ${likelyToConvert.length} leads likely to convert — ${likelyToConvert.slice(0, 3).map(l => `${l.name} (${l.conversion_probability}%)`).join(', ')}.`,
    `At risk: ${likelyToGoCold.length} leads may go cold — ${likelyToGoCold.slice(0, 3).map(l => l.name).join(', ')}.`,
  ].join('\n')

  return {
    date: new Date().toISOString().split('T')[0],
    summary,
    todayFollowUps: todayFollowUps.length,
    needsAttention: needsAttention.slice(0, 10).map(l => ({ id: l.id, name: l.name, priorityScore: l.priority_score, reason: getAttentionReason(l) })),
    likelyToConvert: likelyToConvert.slice(0, 10).map(l => ({ id: l.id, name: l.name, probability: l.conversion_probability, business: l.business_name })),
    likelyToGoCold: likelyToGoCold.slice(0, 10).map(l => ({ id: l.id, name: l.name, business: l.business_name })),
    priorityLeads: priorityLeads.slice(0, 10).map(l => ({ id: l.id, name: l.name, score: l.priority_score, stage: l.status })),
  }
}

function getAttentionReason(lead) {
  if (lead.is_ghosted) return 'Lead has gone silent'
  if (!lead.last_contact_date) return 'Never contacted'
  const days = Math.floor((Date.now() - new Date(lead.last_contact_date).getTime()) / 86400000)
  if (days > 14) return `No contact in ${days} days`
  if (days > 7) return `No contact in ${days} days — re-engage`
  return `Last contact ${days} days ago`
}
