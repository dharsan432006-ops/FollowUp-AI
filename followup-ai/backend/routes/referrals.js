import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import { buildReferralGraph } from '../services/referralGraph.js'

const router = Router()

router.get('/graph', async (req, res) => {
  try {
    const db = await getDb()
    const graph = buildReferralGraph(db)
    res.json(graph)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:leadId', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM referrals WHERE lead_id = ?')
    stmt.bind([req.params.leadId])
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    res.json(rows)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const db = await getDb()
    const { lead_id, referred_by_lead_id, source } = req.body
    if (!lead_id) return res.status(400).json({ error: 'lead_id is required' })
    const id = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`

    let chainPos = 0
    if (referred_by_lead_id) {
      const posStmt = db.prepare('SELECT chain_position FROM referrals WHERE lead_id = ? ORDER BY chain_position DESC LIMIT 1')
      posStmt.bind([referred_by_lead_id])
      if (posStmt.step()) { chainPos = (posStmt.getAsObject().chain_position || 0) + 1 }
      posStmt.free()
    }

    db.run('INSERT INTO referrals (id, lead_id, referred_by_lead_id, source, chain_position) VALUES (?, ?, ?, ?, ?)',
      [id, lead_id, referred_by_lead_id || null, source || 'direct', chainPos])

    db.run('UPDATE leads SET referral_source = ?, referred_by = ? WHERE id = ?',
      [source || 'direct', referred_by_lead_id || null, lead_id])

    saveDb()
    res.status(201).json({ id, success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
