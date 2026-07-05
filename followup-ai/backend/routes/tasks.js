import { Router } from 'express'
import { getDb, saveDb } from '../db.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const { owner, status, lead_id } = req.query
    let sql = 'SELECT * FROM tasks'
    const conditions = []
    const params = []
    if (owner) { conditions.push('owner = ?'); params.push(owner) }
    if (status) { conditions.push('status = ?'); params.push(status) }
    if (lead_id) { conditions.push('lead_id = ?'); params.push(lead_id) }
    if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ')
    sql += ' ORDER BY due_date ASC NULLS LAST, created_at DESC'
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
    const { lead_id, title, owner, due_date, status } = req.body
    if (!title) return res.status(400).json({ error: 'title is required' })
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    db.run('INSERT INTO tasks (id, lead_id, title, owner, due_date, status) VALUES (?, ?, ?, ?, ?, ?)',
      [id, lead_id || null, title, owner || '', due_date || null, status || 'todo'])
    saveDb()
    res.status(201).json({ id, success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.patch('/:id', async (req, res) => {
  try {
    const db = await getDb()
    const { title, owner, due_date, status } = req.body
    const updates = []
    const params = []
    if (title !== undefined) { updates.push('title = ?'); params.push(title) }
    if (owner !== undefined) { updates.push('owner = ?'); params.push(owner) }
    if (due_date !== undefined) { updates.push('due_date = ?'); params.push(due_date) }
    if (status !== undefined) { updates.push('status = ?'); params.push(status) }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' })
    params.push(req.params.id)
    db.run(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, params)
    saveDb()
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
