import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import { checkAutoLost, generateBulkFollowUps } from '../services/automationEngine.js'

const router = Router()

router.get('/rules', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM automation_rules ORDER BY created_at DESC')
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/rules', async (req, res) => {
  try {
    const db = await getDb()
    const { name, trigger_type, config } = req.body
    if (!name || !trigger_type) return res.status(400).json({ error: 'name and trigger_type are required' })
    const id = `ar_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    db.run('INSERT INTO automation_rules (id, name, trigger_type, config) VALUES (?, ?, ?, ?)',
      [id, name, trigger_type, JSON.stringify(config || {})])
    saveDb()
    res.status(201).json({ id, success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.patch('/rules/:id', async (req, res) => {
  try {
    const db = await getDb()
    const { is_active, config } = req.body
    const updates = []
    const params = []
    if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active ? 1 : 0) }
    if (config !== undefined) { updates.push('config = ?'); params.push(JSON.stringify(config)) }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' })
    params.push(req.params.id)
    db.run(`UPDATE automation_rules SET ${updates.join(', ')} WHERE id = ?`, params)
    saveDb()
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/check-auto-lost', async (req, res) => {
  try {
    const db = await getDb()
    const { days_threshold } = req.body
    const threshold = days_threshold || 30

    const stmt = db.prepare("SELECT * FROM leads WHERE status != 'won' AND status != 'lost'")
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()

    const lostLeads = rows.filter(r => checkAutoLost(r, threshold))
    const marked = []
    for (const l of lostLeads) {
      const prevStatus = l.status
      db.run("UPDATE leads SET status = 'lost', loss_reason = ?, updated_at = datetime('now') WHERE id = ?",
        [`Auto-lost after ${threshold} days of inactivity`, l.id])
      db.run("INSERT INTO activities (id, lead_id, type, content, direction, occurred_at) VALUES (?, ?, 'stage_change', ?, NULL, datetime('now'))",
        [`a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, l.id, `Auto-lost from ${prevStatus} — ${threshold} days inactive`])
      marked.push({ id: l.id, name: l.name, previousStatus: prevStatus })
    }
    saveDb()

    res.json({
      autoLost: marked.length,
      leads: marked,
      undoAvailable: marked.length > 0,
    })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/bulk-followup', async (req, res) => {
  try {
    const db = await getDb()
    const { days_since_threshold } = req.body
    const stmt = db.prepare("SELECT * FROM leads WHERE status != 'won' AND status != 'lost' ORDER BY priority_score DESC")
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()

    const bulk = generateBulkFollowUps(rows, days_since_threshold || 3)
    res.json({ leads: bulk, total: bulk.length })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/undo-auto-lost', async (req, res) => {
  try {
    const db = await getDb()
    const { lead_ids, previous_statuses } = req.body
    if (!Array.isArray(lead_ids)) return res.status(400).json({ error: 'lead_ids array required' })

    for (let i = 0; i < lead_ids.length; i++) {
      const prevStatus = previous_statuses?.[i] || 'new'
      db.run("UPDATE leads SET status = ?, loss_reason = NULL, updated_at = datetime('now') WHERE id = ?",
        [prevStatus, lead_ids[i]])
    }
    saveDb()
    res.json({ undone: lead_ids.length })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
