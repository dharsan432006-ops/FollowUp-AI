export function checkAutoLost(lead, configDays) {
  if (!lead.last_contact_date) return false
  const now = Date.now()
  const lastContact = new Date(lead.last_contact_date).getTime()
  const daysSince = Math.floor((now - lastContact) / 86400000)
  const threshold = configDays || 30
  return daysSince >= threshold
}

export function scheduleFollowUpsFromPromises(lead) {
  if (!lead.promised_deadline) return null
  const deadline = new Date(lead.promised_deadline)
  const now = new Date()
  if (deadline < now) {
    return {
      lead_id: lead.id,
      scheduled_for: now.toISOString(),
      reason: `Promise due: ${lead.promised_action || 'Follow-up'}`,
      status: 'pending',
    }
  }
  return null
}

export function scheduleFollowUpFromInactivity(lead, maxInactiveDays = 7) {
  if (!lead.last_contact_date) return null
  const now = Date.now()
  const lastContact = new Date(lead.last_contact_date).getTime()
  const daysSince = Math.floor((now - lastContact) / 86400000)
  if (daysSince >= maxInactiveDays) {
    return {
      lead_id: lead.id,
      scheduled_for: new Date(now + 86400000).toISOString(),
      reason: `${daysSince} days without contact — automated follow-up reminder`,
      status: 'pending',
    }
  }
  return null
}

export function generateBulkFollowUps(leads, daysSinceThreshold = 3) {
  const now = Date.now()
  return leads
    .filter(l => {
      if (l.status === 'won' || l.status === 'lost') return false
      if (!l.last_contact_date) return true
      const days = Math.floor((now - new Date(l.last_contact_date).getTime()) / 86400000)
      return days >= daysSinceThreshold
    })
    .map(l => ({
      leadId: l.id,
      leadName: l.name,
      lastContactDays: l.last_contact_date
        ? Math.floor((now - new Date(l.last_contact_date).getTime()) / 86400000)
        : 999,
      draftMessage: generateDraftForLead(l),
    }))
}

function generateDraftForLead(lead) {
  const daysSince = lead.last_contact_date
    ? Math.floor((Date.now() - new Date(lead.last_contact_date).getTime()) / 86400000)
    : 0

  if (lead.promised_deadline && new Date(lead.promised_deadline).getTime() < Date.now()) {
    return `Hey ${lead.name}, circling back on ${lead.promised_action || 'what we discussed'} — want to reschedule?`
  }
  if (daysSince > 7) {
    return `Hey ${lead.name}, been a while! How's ${lead.business_name || 'everything'} going?`
  }
  return `Hey ${lead.name}, just checking in — any thoughts on ${lead.business_name || 'our last chat'}?`
}
