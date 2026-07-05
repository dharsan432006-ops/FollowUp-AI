import { Router } from 'express'
import { getDb, saveDb } from '../db.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const { date } = req.query
    let sql = "SELECT f.*, l.name as lead_name FROM followups f JOIN leads l ON l.id = f.lead_id WHERE f.status = 'pending'"
    const params = []
    if (date) {
      sql += ' AND date(f.scheduled_for) = date(?)'
      params.push(date)
    }
    sql += ' ORDER BY f.scheduled_for ASC'
    const stmt = db.prepare(sql)
    stmt.bind(params)
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const db = await getDb()
    const { lead_id, scheduled_for, reason } = req.body
    if (!lead_id || !scheduled_for) return res.status(400).json({ error: 'lead_id and scheduled_for are required' })
    const id = `f_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    db.run('INSERT INTO followups (id, lead_id, scheduled_for, reason) VALUES (?, ?, ?, ?)',
      [id, lead_id, scheduled_for, reason || null])
    saveDb()
    res.status(201).json({ id, success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.patch('/:id', async (req, res) => {
  try {
    const db = await getDb()
    const { status } = req.body
    if (!status) return res.status(400).json({ error: 'status is required' })
    db.run('UPDATE followups SET status = ? WHERE id = ?', [status, req.params.id])
    saveDb()
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
