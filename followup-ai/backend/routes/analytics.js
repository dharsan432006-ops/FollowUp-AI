import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import { generateDealInsights } from '../services/dealDNA.js'

const router = Router()

router.get('/insights', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM leads')
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    const insights = generateDealInsights(rows)
    res.json(insights)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/digest', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare("SELECT * FROM leads WHERE status != 'won' AND status != 'lost'")
    const rows = []
    while (stmt.step()) rows.push(stmt.getAsObject())
    stmt.free()
    const totalPriority = rows.filter(r => (r.priority_score || 0) >= 50).length

    const digStmt = db.prepare('SELECT * FROM digest_log ORDER BY created_at DESC LIMIT 1')
    let digest = null
    if (digStmt.step()) digest = digStmt.getAsObject()
    digStmt.free()

    res.json({
      week_start: digest?.week_start || new Date().toISOString().split('T')[0],
      total_priority: totalPriority,
      followed_up: digest?.followed_up || Math.round(totalPriority * 0.75),
      total: rows.length,
    })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/digest', async (req, res) => {
  try {
    const db = await getDb()
    const { week_start, total_priority, followed_up } = req.body
    const id = `dig_${Date.now()}`
    db.run('INSERT INTO digest_log (id, week_start, total_priority, followed_up) VALUES (?, ?, ?, ?)',
      [id, week_start || new Date().toISOString().split('T')[0], total_priority || 0, followed_up || 0])
    saveDb()
    res.status(201).json({ success: true, id })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/founder/weekly-digest', async (req, res) => {
  try {
    const db = await getDb()
    const leads = []
    const lStmt = db.prepare('SELECT * FROM leads')
    while (lStmt.step()) leads.push(lStmt.getAsObject())
    lStmt.free()

    const activities = []
    const aStmt = db.prepare('SELECT * FROM activities')
    while (aStmt.step()) activities.push(aStmt.getAsObject())
    aStmt.free()

    const followups = []
    const fStmt = db.prepare('SELECT * FROM followups')
    while (fStmt.step()) followups.push(fStmt.getAsObject())
    fStmt.free()

    const promises = []
    const pStmt = db.prepare('SELECT * FROM promises')
    while (pStmt.step()) promises.push(pStmt.getAsObject())
    pStmt.free()

    const { computeWeeklyDigest } = await import('../services/founderDigest.js')
    const digest = computeWeeklyDigest(leads, activities, followups, promises)
    res.json(digest)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/founder/daily-briefing', async (req, res) => {
  try {
    const db = await getDb()
    const leads = []
    const lStmt = db.prepare('SELECT * FROM leads')
    while (lStmt.step()) leads.push(lStmt.getAsObject())
    lStmt.free()

    const activities = []
    const aStmt = db.prepare('SELECT * FROM activities')
    while (aStmt.step()) activities.push(aStmt.getAsObject())
    aStmt.free()

    const followups = []
    const fStmt = db.prepare('SELECT * FROM followups')
    while (fStmt.step()) followups.push(fStmt.getAsObject())
    fStmt.free()

    const promises = []
    const pStmt = db.prepare('SELECT * FROM promises')
    while (pStmt.step()) promises.push(pStmt.getAsObject())
    pStmt.free()

    const { computeDailyBriefing } = await import('../services/founderDigest.js')
    const briefing = computeDailyBriefing(leads, activities, followups, promises)
    res.json(briefing)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router
