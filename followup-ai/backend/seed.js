import { initDb, getDb, saveDb } from './db.js'
import { computeLeadScore } from './services/leadScoring.js'

const sampleLeads = [
  { name: 'Sarah Chen', business_name: 'BrightPath Analytics', channel: 'email', status: 'warm', last_contact_date: '2026-06-28T10:30:00Z', promised_action: 'Send API documentation', promised_deadline: '2026-07-02T10:00:00Z', conversation_history: [{ sender: 'lead', message: 'Hi! I saw BrightPath and I think it could work for us.', timestamp: '2026-06-27T09:00:00Z' }, { sender: 'you', message: 'Great! What aspects are most important for your team?', timestamp: '2026-06-27T09:05:00Z' }, { sender: 'lead', message: 'We need custom API integrations for our workflow.', timestamp: '2026-06-27T09:10:00Z' }, { sender: 'you', message: 'We support that! Let me send you our API documentation.', timestamp: '2026-06-27T09:15:00Z' }] },
  { name: 'Marcus Johnson', business_name: 'Johnson & Co Realty', channel: 'call', status: 'hot', last_contact_date: '2026-06-29T14:00:00Z', promised_action: 'Send revised 2-year pricing', promised_deadline: '2026-07-01T14:00:00Z', conversation_history: [{ sender: 'lead', message: 'Hey, can you send me the 2-year pricing?', timestamp: '2026-06-29T14:00:00Z' }, { sender: 'you', message: 'Absolutely! I will prepare that right away.', timestamp: '2026-06-29T14:05:00Z' }] },
  { name: 'Emily Torres', business_name: 'Torres Design Studio', channel: 'email', status: 'new', last_contact_date: '2026-06-25T09:00:00Z', conversation_history: [{ sender: 'lead', message: 'Just signed up for the trial. How do I get started?', timestamp: '2026-06-25T09:00:00Z' }] },
  { name: 'David Park', business_name: 'Park Medical Group', channel: 'email', status: 'cold', last_contact_date: '2026-06-15T10:00:00Z', promised_action: 'Send compliance whitepaper', promised_deadline: '2026-06-22T10:00:00Z', conversation_history: [{ sender: 'lead', message: 'We need compliance documentation before we proceed.', timestamp: '2026-06-15T10:00:00Z' }, { sender: 'you', message: 'I will send our compliance whitepaper this week.', timestamp: '2026-06-15T10:05:00Z' }] },
  { name: 'Aisha Patel', business_name: 'Patel Consulting Group', channel: 'whatsapp', status: 'warm', last_contact_date: '2026-06-27T16:00:00Z', conversation_history: [{ sender: 'lead', message: 'How does your team management feature work?', timestamp: '2026-06-27T16:00:00Z' }, { sender: 'you', message: 'Great question! You can create teams, assign leads, and set permissions.', timestamp: '2026-06-27T16:03:00Z' }, { sender: 'lead', message: 'Can I have different access levels for consultants?', timestamp: '2026-06-27T16:05:00Z' }, { sender: 'you', message: 'Yes, we have role-based access. I will prepare a 15-seat quote.', timestamp: '2026-06-27T16:08:00Z' }] },
  { name: 'Tom Baker', business_name: 'Baker & Sons Construction', channel: 'call', status: 'hot', last_contact_date: '2026-06-29T10:00:00Z', conversation_history: [{ sender: 'lead', message: 'Legal is reviewing the contract. Should have an answer soon.', timestamp: '2026-06-29T10:00:00Z' }, { sender: 'you', message: 'Great news! Let me know if they need anything from our side.', timestamp: '2026-06-29T10:05:00Z' }] },
  { name: 'Priya Sharma', business_name: 'Sharma & Associates Law', channel: 'email', status: 'warm', last_contact_date: '2026-06-26T14:00:00Z', promised_action: 'Send SOC2 report', promised_deadline: '2026-07-03T14:00:00Z', conversation_history: [{ sender: 'lead', message: 'We need SOC2 compliance documentation for our legal review.', timestamp: '2026-06-26T14:00:00Z' }, { sender: 'you', message: 'I will send that over this week.', timestamp: '2026-06-26T14:05:00Z' }] },
  { name: 'Carlos Mendez', business_name: 'Mendez Marketing Agency', channel: 'whatsapp', status: 'hot', last_contact_date: '2026-06-28T15:30:00Z', conversation_history: [{ sender: 'lead', message: 'We manage 20+ clients. Do you support white-label?', timestamp: '2026-06-28T15:30:00Z' }, { sender: 'you', message: 'Yes, white-label is something we support. Let me schedule a demo.', timestamp: '2026-06-28T15:35:00Z' }, { sender: 'lead', message: 'Perfect, can we do it this week?', timestamp: '2026-06-28T15:40:00Z' }, { sender: 'you', message: 'Absolutely! I will send you a calendar invite.', timestamp: '2026-06-28T15:42:00Z' }] },
  { name: 'Rachel Green', business_name: 'Green Veterinary Clinics', channel: 'whatsapp', status: 'warm', last_contact_date: '2026-06-24T13:00:00Z', promised_action: 'Send multi-location pricing', promised_deadline: '2026-06-30T13:00:00Z', conversation_history: [{ sender: 'lead', message: 'I run 3 clinics. Do you support multi-location?', timestamp: '2026-06-24T13:00:00Z' }, { sender: 'you', message: 'Yes, we have multi-location features. Let me send you pricing.', timestamp: '2026-06-24T13:05:00Z' }] },
  { name: 'James O\'Brien', business_name: 'O\'Brien Tech Solutions', channel: 'whatsapp', status: 'new', last_contact_date: '2026-06-29T08:00:00Z', conversation_history: [{ sender: 'lead', message: 'Just created an account. Looking for a small team plan for 5 people.', timestamp: '2026-06-29T08:00:00Z' }] },
  { name: 'Ryan Murphy', business_name: 'Murphy Logistics', channel: 'email', status: 'cold', last_contact_date: '2026-06-10T10:00:00Z', conversation_history: [{ sender: 'you', message: 'Hi Ryan, we offer logistics management solutions.', timestamp: '2026-06-10T10:00:00Z' }] },
  { name: 'Mike\'s Downtown Gym', business_name: 'Mike\'s Downtown Gym', channel: 'instore', status: 'warm', last_contact_date: '2026-06-26T09:00:00Z', conversation_history: [{ sender: 'lead', message: 'Saw your flyer at the front desk. We need a better member follow-up system.', timestamp: '2026-06-26T09:00:00Z' }, { sender: 'you', message: 'Great! I can show you how it works for gyms.', timestamp: '2026-06-26T09:05:00Z' }] },
  { name: 'Brew & Bean Cafe', business_name: 'Brew & Bean Cafe', channel: 'instore', status: 'new', last_contact_date: '2026-06-28T11:00:00Z', conversation_history: [{ sender: 'lead', message: 'We are interested in a loyalty follow-up system for our cafe.', timestamp: '2026-06-28T11:00:00Z' }] },
  { name: 'Elite Skin Clinic', business_name: 'Elite Skin Clinic', channel: 'whatsapp', status: 'hot', last_contact_date: '2026-06-29T17:00:00Z', conversation_history: [{ sender: 'lead', message: 'We need appointment reminder automation. Can you handle bookings too?', timestamp: '2026-06-29T17:00:00Z' }, { sender: 'you', message: 'Yes, booking integration is available. Want to see a demo?', timestamp: '2026-06-29T17:03:00Z' }, { sender: 'lead', message: 'Yes please! Tomorrow morning works.', timestamp: '2026-06-29T17:05:00Z' }] },
  { name: 'Hair & Now Salon', business_name: 'Hair & Now Salon', channel: 'instore', status: 'cold', last_contact_date: '2026-06-14T15:00:00Z', conversation_history: [{ sender: 'lead', message: 'We might be interested in your rebooking system.', timestamp: '2026-06-14T15:00:00Z' }, { sender: 'you', message: 'Great, I can send you more information.', timestamp: '2026-06-14T15:05:00Z' }] },
]

async function seed() {
  await initDb()
  const db = await getDb()

  db.run('DELETE FROM leads')

  for (const item of sampleLeads) {
    const leadId = `l_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const lead = {
      id: leadId,
      name: item.name,
      business_name: item.business_name || '',
      channel: item.channel || 'email',
      conversation_history: JSON.stringify(item.conversation_history || []),
      last_contact_date: item.last_contact_date || new Date().toISOString(),
      status: item.status || 'new',
      promised_action: item.promised_action || null,
      promised_deadline: item.promised_deadline || null,
      google_maps_data: JSON.stringify(item.google_maps_data || {}),
      priority_score: 0,
      score_reasons: '[]',
    }
    const scored = computeLeadScore(lead)
    lead.priority_score = scored.priority_score
    lead.score_reasons = JSON.stringify(scored.score_reasons)

    db.run(`INSERT INTO leads (id, name, business_name, channel, conversation_history, last_contact_date, status, promised_action, promised_deadline, google_maps_data, priority_score, score_reasons) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [lead.id, lead.name, lead.business_name, lead.channel, lead.conversation_history, lead.last_contact_date, lead.status, lead.promised_action, lead.promised_deadline, lead.google_maps_data, lead.priority_score, lead.score_reasons])
    console.log(`  ✓ ${item.name} → priority ${scored.priority_score}`)
  }

  saveDb()
  console.log(`Seeded ${sampleLeads.length} leads.`)
}

seed().catch(console.error)
