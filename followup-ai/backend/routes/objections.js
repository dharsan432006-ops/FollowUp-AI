import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import { detectObjection, findSimilarObjections, findSimilarBusinessObjections } from '../services/objectionLibrary.js'

const router = Router()

router.get('/:leadId', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM objection_library WHERE lead_id = ? ORDER BY created_at DESC')
    stmt.bind([req.params.leadId])
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/:leadId/detect', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([req.params.leadId])
    if (!stmt.step()) { stmt.free(); return res.status(404).json({ error: 'Not found' }) }
    const lead = stmt.getAsObject()
    stmt.free()

    const history = JSON.parse(lead.conversation_history || '[]')
    const objections = []
    for (const msg of history) {
      const detected = detectObjection(msg.message || msg.content || '')
      if (detected) {
        if (!objections.some(o => o.category === detected.category)) {
          objections.push(detected)
        }
      }
    }

    const similarMatches = []
    for (const obj of objections) {
      const similar = findSimilarObjections(db, req.params.leadId, obj.category)
      const businessSimilar = findSimilarBusinessObjections(db, req.params.leadId, lead.business_name)
      similarMatches.push({
        objection: obj,
        similarResponses: [...similar, ...businessSimilar].slice(0, 5),
      })
    }

    res.json({ objections, similarMatches })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const db = await getDb()
    const { lead_id, objection_category, objection_text, successful_response, business_context, outcome } = req.body
    if (!lead_id || !objection_category || !objection_text) return res.status(400).json({ error: 'lead_id, objection_category, and objection_text are required' })
    const id = `obj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    db.run('INSERT INTO objection_library (id, lead_id, objection_category, objection_text, successful_response, business_context, outcome) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, lead_id, objection_category, objection_text, successful_response || null, business_context || null, outcome || null])
    saveDb()
    res.status(201).json({ id, success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/search/:category', async (req, res) => {
  try {
    const db = await getDb()
    const dbObj = await db
    const similar = findSimilarObjections(dbObj, '', req.params.category)
    res.json(similar)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
