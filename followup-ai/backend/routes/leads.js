import { Router } from 'express'
import { getDb, saveDb, safeParse } from '../db.js'
import { computeLeadScore } from '../services/leadScoring.js'
import { findAtRiskLeads } from '../services/regretEngine.js'
import { generatePitch } from '../services/pitchAdvisor.js'

const router = Router()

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

router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const { stage, score, tag, source } = req.query
    let sql = 'SELECT * FROM leads'
    const conditions = []
    const params = []
    if (stage) { conditions.push('status = ?'); params.push(stage) }
    if (score) { conditions.push('priority_score >= ?'); params.push(score === 'hot' ? 70 : score === 'warm' ? 35 : 0) }
    if (source) { conditions.push('source = ?'); params.push(source) }
    if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ')
    sql += ' ORDER BY priority_score DESC, last_contact_date DESC'
    const stmt = db.prepare(sql)
    stmt.bind(params)
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()

    let result = rows.map(rowToObj)
    if (tag) {
      result = result.filter(l => l.tags.includes(tag))
    }
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()
    res.json(rowToObj(row))
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.patch('/:id', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    stmt.free()

    const allowed = ['name', 'business_name', 'email', 'phone', 'channel', 'status', 'promised_action', 'promised_deadline', 'deal_value', 'loss_reason', 'ai_summary', 'notes']
    const updates = []
    const params = []
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`)
        params.push(req.body[field])
      }
    }
    if (req.body.conversation_history !== undefined) {
      updates.push('conversation_history = ?')
      params.push(JSON.stringify(req.body.conversation_history))
    }
    if (req.body.tags !== undefined) {
      updates.push('tags = ?')
      params.push(JSON.stringify(req.body.tags))
    }
    if (req.body.google_maps_data !== undefined) {
      updates.push('google_maps_data = ?')
      params.push(JSON.stringify(req.body.google_maps_data))
    }
    if (req.body.last_contact_date !== undefined) {
      updates.push('last_contact_date = ?')
      params.push(req.body.last_contact_date)
    }

    if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' })

    updates.push("updated_at = datetime('now')")
    params.push(req.params.id)
    db.run(`UPDATE leads SET ${updates.join(', ')} WHERE id = ?`, params)
    saveDb()

    const getStmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    getStmt.bind([req.params.id])
    getStmt.step()
    const updated = getStmt.getAsObject()
    getStmt.free()
    res.json(rowToObj(updated))
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const db = await getDb()
    const { id, name, business_name, email, phone, channel, conversation_history, last_contact_date, status, promised_action, promised_deadline, google_maps_data, source, tags, deal_value } = req.body
    if (!name) return res.status(400).json({ error: 'Name is required' })

    const leadId = id || `l_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const lead = {
      id: leadId,
      name,
      business_name: business_name || '',
      email: email || '',
      phone: phone || '',
      channel: channel || 'email',
      conversation_history: JSON.stringify(conversation_history || []),
      last_contact_date: last_contact_date || new Date().toISOString(),
      status: status || 'new',
      promised_action: promised_action || null,
      promised_deadline: promised_deadline || null,
      google_maps_data: JSON.stringify(google_maps_data || {}),
      source: source || 'manual',
      tags: JSON.stringify(tags || []),
      deal_value: deal_value || null,
      priority_score: 0,
      score_reasons: '[]',
    }

    const scored = computeLeadScore(lead)
    lead.priority_score = scored.priority_score
    lead.score_reasons = JSON.stringify(scored.score_reasons)

    db.run(`INSERT INTO leads (id, name, business_name, email, phone, channel, conversation_history, last_contact_date, status, promised_action, promised_deadline, google_maps_data, source, tags, deal_value, priority_score, score_reasons) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [lead.id, lead.name, lead.business_name, lead.email, lead.phone, lead.channel, lead.conversation_history, lead.last_contact_date, lead.status, lead.promised_action, lead.promised_deadline, lead.google_maps_data, lead.source, lead.tags, lead.deal_value, lead.priority_score, lead.score_reasons])
    saveDb()

    res.status(201).json(rowToObj(lead))
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/:id/rescore', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()

    const scored = computeLeadScore(row)
    db.run("UPDATE leads SET priority_score = ?, score_reasons = ?, updated_at = datetime('now') WHERE id = ?",
      [scored.priority_score, JSON.stringify(scored.score_reasons), req.params.id])
    saveDb()

    res.json({ ...rowToObj(row), priority_score: scored.priority_score, score_reasons: scored.score_reasons })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/:id/pitch', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()
    row.conversation_history = JSON.parse(row.conversation_history || '[]')
    const pitch = generatePitch(row)
    res.json(pitch)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/:id/send', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()

    const { content } = req.body
    if (!content) return res.status(400).json({ error: 'Message content is required' })

    const history = JSON.parse(row.conversation_history || '[]')
    history.push({ sender: 'you', message: content, timestamp: new Date().toISOString() })
    const updatedHistory = JSON.stringify(history)
    const now = new Date().toISOString()

    db.run("UPDATE leads SET conversation_history = ?, last_contact_date = ?, updated_at = datetime('now') WHERE id = ?",
      [updatedHistory, now, req.params.id])

    const activityId = `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    db.run("INSERT INTO activities (id, lead_id, type, content, direction, actor, occurred_at) VALUES (?, ?, 'message', ?, 'outgoing', 'You', ?)",
      [activityId, req.params.id, content, now])

    db.run("INSERT INTO notifications (id, user_id, type, message, lead_id) VALUES (?, 'demo_user', 'message_sent', ?, ?)",
      [`n_${Date.now()}`, `Sent message to ${row.name}: ${content.slice(0, 60)}`, req.params.id])

    const scored = computeLeadScore({ ...row, conversation_history: updatedHistory, last_contact_date: now })
    db.run("UPDATE leads SET priority_score = ?, score_reasons = ?, updated_at = datetime('now') WHERE id = ?",
      [scored.priority_score, JSON.stringify(scored.score_reasons), req.params.id])

    saveDb()

    const getStmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    getStmt.bind([req.params.id])
    getStmt.step()
    const updated = rowToObj(getStmt.getAsObject())
    getStmt.free()

    res.json({ success: true, lead: updated, activity_id: activityId })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/queue/priority', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare("SELECT * FROM leads WHERE status != 'won' AND status != 'lost' ORDER BY priority_score DESC, last_contact_date ASC")
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows.map(rowToObj))
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/queue/at-risk', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare("SELECT * FROM leads WHERE status != 'won' AND status != 'lost'")
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    const parsed = rows.map(rowToObj)
    const atRisk = findAtRiskLeads(parsed)
    res.json(atRisk)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    const db = await getDb()
    db.run('DELETE FROM leads WHERE id = ?', [req.params.id])
    saveDb()
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id/ghost-score', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()

    const { computeConversionProbability } = await import('../services/ghostDetector.js')
    const result = computeConversionProbability(row)

    db.run("UPDATE leads SET conversion_probability = ?, ghost_score = ? WHERE id = ?",
      [result.probability, result.ghost_score, req.params.id])
    saveDb()

    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id/sentiment', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare("SELECT * FROM activities WHERE lead_id = ? AND type IN ('message', 'conversation') ORDER BY occurred_at ASC")
    stmt.bind([req.params.id])
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()

    const { computeTimelineScores, analyzeMessage } = await import('../services/sentimentAnalyzer.js')
    const result = computeTimelineScores(rows)

    for (const item of result.timeline) {
      const act = rows.find(a => a.id === item.activity_id)
      if (act && act.sentiment_score === null) {
        db.run("UPDATE activities SET sentiment_score = ? WHERE id = ?", [item.score, item.activity_id])
      }
    }
    saveDb()

    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id/competitor-detection', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()

    const history = JSON.parse(row.conversation_history || '[]')
    const { detectCompetitorMentions } = await import('../services/competitorDetector.js')
    const result = detectCompetitorMentions(history)

    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id/contact-predictor', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare("SELECT * FROM activities WHERE lead_id = ? ORDER BY occurred_at ASC")
    stmt.bind([req.params.id])
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()

    const { computeBestTimeToContact } = await import('../services/contactPredictor.js')
    const result = computeBestTimeToContact(rows)

    if (result.bestDay) {
      db.run("UPDATE leads SET best_contact_day = ?, best_contact_hour = ? WHERE id = ?",
        [result.bestDay, result.bestHour, req.params.id])
      saveDb()
    }

    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id/sent-messages', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM sent_messages WHERE lead_id = ? ORDER BY sent_at DESC')
    stmt.bind([req.params.id])
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/duplicates', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads')
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()

    const { detectDuplicates } = await import('../services/duplicateDetector.js')
    const result = detectDuplicates(rows)
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/merge', async (req, res) => {
  try {
    const db = await getDb()
    const { primary_id, merge_ids } = req.body
    if (!primary_id || !merge_ids || !Array.isArray(merge_ids)) {
      return res.status(400).json({ error: 'primary_id and merge_ids array required' })
    }

    const primary = db.prepare('SELECT * FROM leads WHERE id = ?')
    primary.bind([primary_id])
    if (!primary.step()) { primary.free(); return res.status(404).json({ error: 'Primary lead not found' }) }
    const primaryLead = primary.getAsObject()
    primary.free()

    for (const mergeId of merge_ids) {
      const mergeStmt = db.prepare('SELECT * FROM leads WHERE id = ?')
      mergeStmt.bind([mergeId])
      if (!mergeStmt.step()) { mergeStmt.free(); continue }
      const mergeLead = mergeStmt.getAsObject()
      mergeStmt.free()

      if (!primaryLead.phone && mergeLead.phone) {
        db.run("UPDATE leads SET phone = ? WHERE id = ?", [mergeLead.phone, primary_id])
      }
      if (!primaryLead.email && mergeLead.email) {
        db.run("UPDATE leads SET email = ? WHERE id = ?", [mergeLead.email, primary_id])
      }

      db.run("UPDATE activities SET lead_id = ? WHERE lead_id = ?", [primary_id, mergeId])
      db.run("UPDATE promises SET lead_id = ? WHERE lead_id = ?", [primary_id, mergeId])
      db.run("UPDATE followups SET lead_id = ? WHERE lead_id = ?", [primary_id, mergeId])
      db.run("UPDATE tasks SET lead_id = ? WHERE lead_id = ?", [primary_id, mergeId])
      db.run("DELETE FROM leads WHERE id = ?", [mergeId])
    }

    saveDb()
    res.json({ success: true, primary_id, merged: merge_ids.length })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/:id/enrich', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.id])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const row = stmt.getAsObject()
    stmt.free()

    const { enrichWithMapsData } = await import('../services/mapsEnrichment.js')
    const enriched = enrichWithMapsData(row, req.body || {})

    db.run("UPDATE leads SET google_maps_data = ?, enrichment_signals = ?, updated_at = datetime('now') WHERE id = ?",
      [JSON.stringify(enriched.mapsData), JSON.stringify(enriched.signals), req.params.id])

    const scored = computeLeadScore({ ...row, google_maps_data: JSON.stringify(enriched.mapsData) })
    db.run("UPDATE leads SET priority_score = ?, score_reasons = ? WHERE id = ?",
      [scored.priority_score, JSON.stringify(scored.score_reasons), req.params.id])
    saveDb()

    res.json(enriched)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
