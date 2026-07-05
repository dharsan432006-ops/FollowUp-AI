import { Router } from 'express'
import { getDb, saveDb } from '../db.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare("SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50")
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.patch('/:id/read', async (req, res) => {
  try {
    const db = await getDb()
    db.run('UPDATE notifications SET read = 1 WHERE id = ?', [req.params.id])
    saveDb()
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
