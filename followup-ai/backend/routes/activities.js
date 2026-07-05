import { Router } from 'express'
import { getDb, saveDb } from '../db.js'

const router = Router({ mergeParams: true })

router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const { leadId } = req.params
    const stmt = db.prepare('SELECT * FROM activities WHERE lead_id = ? ORDER BY occurred_at DESC, created_at DESC')
    stmt.bind([leadId])
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const db = await getDb()
    const { leadId } = req.params
    const { type, content, direction, actor, sentiment, intent, occurred_at } = req.body
    if (!type || !content) return res.status(400).json({ error: 'type and content are required' })

    const id = `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const now = new Date().toISOString()

    db.run('INSERT INTO activities (id, lead_id, type, content, direction, actor, sentiment, intent, occurred_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, leadId, type, content, direction || null, actor || 'You', sentiment || null, intent || null, occurred_at || now])

    db.run("UPDATE leads SET updated_at = datetime('now') WHERE id = ?", [leadId])

    saveDb()
    res.status(201).json({ id, success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
