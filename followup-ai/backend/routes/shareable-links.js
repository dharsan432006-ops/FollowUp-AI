import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import crypto from 'crypto'

const router = Router()

router.post('/', async (req, res) => {
  try {
    const db = await getDb()
    const { lead_id, expires_in_days } = req.body
    if (!lead_id) return res.status(400).json({ error: 'lead_id is required' })

    const token = crypto.randomBytes(24).toString('hex')
    const id = `sl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`

    let expiresAt = null
    if (expires_in_days) {
      const d = new Date()
      d.setDate(d.getDate() + expires_in_days)
      expiresAt = d.toISOString()
    }

    db.run('INSERT INTO shareable_links (id, lead_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [id, lead_id, token, expiresAt])
    saveDb()

    res.status(201).json({
      id,
      token,
      url: `/share/${token}`,
      expires_at: expiresAt,
    })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:token', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM shareable_links WHERE token = ? AND is_active = 1')
    stmt.bind([req.params.token])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Link not found or expired' }) }
    const link = stmt.getAsObject()
    stmt.free()

    if (link.expires_at && new Date(link.expires_at) < new Date()) {
      return res.status(410).json({ error: 'Link has expired' })
    }

    const leadStmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    leadStmt.bind([link.lead_id])
    if (!leadStmt.step()) { leadStmt.free(); return res.status(404).json({ error: 'Lead not found' }) }
    const lead = leadStmt.getAsObject()
    leadStmt.free()

    const actStmt = db.prepare("SELECT * FROM activities WHERE lead_id = ? ORDER BY occurred_at DESC LIMIT 20")
    actStmt.bind([link.lead_id])
    const activities = []
    while (actStmt.step()) activities.push(actStmt.getAsObject())
    actStmt.free()

    const promStmt = db.prepare("SELECT * FROM promises WHERE lead_id = ? AND status = 'pending'")
    promStmt.bind([link.lead_id])
    const promises = []
    while (promStmt.step()) promises.push(promStmt.getAsObject())
    promStmt.free()

    res.json({
      lead: {
        name: lead.name,
        business_name: lead.business_name,
        status: lead.status,
        ai_summary: lead.ai_summary,
        priority_score: lead.priority_score,
        conversion_probability: lead.conversion_probability,
        last_contact_date: lead.last_contact_date,
      },
      activities: activities.slice(0, 10).map(a => ({
        type: a.type,
        content: a.content,
        occurred_at: a.occurred_at,
      })),
      promises: promises.map(p => ({
        content: p.content,
        due_date: p.due_date,
        status: p.status,
      })),
    })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    const db = await getDb()
    db.run('UPDATE shareable_links SET is_active = 0 WHERE id = ?', [req.params.id])
    saveDb()
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
