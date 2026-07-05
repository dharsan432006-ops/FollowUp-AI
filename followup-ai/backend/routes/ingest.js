import { Router } from 'express'
import { getDb, saveDb, safeParse } from '../db.js'
import { computeLeadScore } from '../services/leadScoring.js'

const router = Router()

function parseWhatsAppExport(text) {
  const lines = text.split('\n').filter(l => l.trim())
  const messages = []
  const whatsappRegex = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?)\s*-\s*(.+?):\s*(.+)$/
  const simpleRegex = /^\[?(.+?)\]?\s*[:-]\s*(.+)$/

  for (const line of lines) {
    let match = line.match(whatsappRegex)
    if (match) {
      const [, date, time, sender, message] = match
      messages.push({ sender: sender.trim(), message: message.trim(), timestamp: `${date} ${time}` })
      continue
    }
    match = line.match(simpleRegex)
    if (match) {
      const [, sender, message] = match
      const lastTs = messages.length > 0 ? messages[messages.length - 1].timestamp : new Date().toISOString()
      messages.push({ sender: sender.trim(), message: message.trim(), timestamp: lastTs })
    }
  }

  if (messages.length === 0) {
    messages.push({ sender: 'lead', message: text.slice(0, 200), timestamp: new Date().toISOString() })
  }

  const leadName = messages.length > 0
    ? messages.find(m => m.sender !== 'You' && m.sender !== 'Me')?.sender?.replace(/[^a-zA-Z ]/g, '').trim() || 'Unknown'
    : 'Unknown'

  const lastContact = messages.length > 0 ? messages[messages.length - 1].timestamp : new Date().toISOString()

  return { name: leadName, messages, lastContactDate: lastContact }
}

function rowToObj(r) {
  if (!r) return null
  return {
    ...r,
    conversation_history: safeParse(r.conversation_history, []),
    score_reasons: safeParse(r.score_reasons, []),
    google_maps_data: safeParse(r.google_maps_data, {}),
    tags: safeParse(r.tags, []),
  }
}

router.post('/whatsapp', async (req, res) => {
  try {
    const db = await getDb()
    const { text } = req.body
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'WhatsApp text is required' })
    }

    const parsed = parseWhatsAppExport(text)
    const leadId = `l_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`

    const lead = {
      id: leadId,
      name: parsed.name,
      business_name: '',
      channel: 'whatsapp',
      conversation_history: JSON.stringify(parsed.messages),
      last_contact_date: parsed.lastContactDate,
      status: 'new',
      source: 'whatsapp',
      tags: JSON.stringify(['whatsapp-import']),
      priority_score: 0,
      score_reasons: '[]',
    }

    const scored = computeLeadScore(lead)
    lead.priority_score = scored.priority_score
    lead.score_reasons = JSON.stringify(scored.score_reasons)

    db.run(`INSERT INTO leads (id, name, business_name, channel, conversation_history, last_contact_date, status, source, tags, priority_score, score_reasons) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [lead.id, lead.name, lead.business_name, lead.channel, lead.conversation_history, lead.last_contact_date, lead.status, lead.source, lead.tags, lead.priority_score, lead.score_reasons])

    for (const msg of parsed.messages) {
      const activityId = `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      const direction = (msg.sender === 'You' || msg.sender === 'Me') ? 'outgoing' : 'incoming'
      db.run(`INSERT INTO activities (id, lead_id, type, content, direction, actor, occurred_at) VALUES (?, ?, 'message', ?, ?, ?, ?)`,
        [activityId, leadId, msg.message, direction, msg.sender, msg.timestamp])
    }

    saveDb()

    res.status(201).json({
      lead: rowToObj(lead),
      message_count: parsed.messages.length,
    })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/csv', async (req, res) => {
  try {
    const db = await getDb()
    const { leads } = req.body
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ error: 'Array of leads required' })
    }

    let count = 0
    for (const item of leads) {
      const leadId = item.id || `l_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      const lead = {
        id: leadId,
        name: item.name || 'Unknown',
        business_name: item.business_name || item.business || '',
        email: item.email || '',
        phone: item.phone || '',
        channel: item.channel || 'email',
        conversation_history: JSON.stringify(item.conversation_history || []),
        last_contact_date: item.last_contact_date || item.lastContact || new Date().toISOString(),
        status: item.status || 'new',
        source: item.source || 'csv_import',
        tags: JSON.stringify(item.tags || []),
        deal_value: item.deal_value || null,
        priority_score: 0,
        score_reasons: '[]',
      }
      const scored = computeLeadScore(lead)
      lead.priority_score = scored.priority_score
      lead.score_reasons = JSON.stringify(scored.score_reasons)

      db.run(`INSERT INTO leads (id, name, business_name, email, phone, channel, conversation_history, last_contact_date, status, source, tags, deal_value, priority_score, score_reasons) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [lead.id, lead.name, lead.business_name, lead.email, lead.phone, lead.channel, lead.conversation_history, lead.last_contact_date, lead.status, lead.source, lead.tags, lead.deal_value, lead.priority_score, lead.score_reasons])
      count++
    }
    saveDb()
    res.status(201).json({ count })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
