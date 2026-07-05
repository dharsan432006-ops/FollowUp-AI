import { Router } from 'express'
import { getDb, saveDb } from '../db.js'
import { computeLeadScore } from '../services/leadScoring.js'

const router = Router()

router.get('/:leadId', async (req, res) => {
  try {
    const db = await getDb()
    const stmt = db.prepare('SELECT * FROM voice_notes WHERE lead_id = ? ORDER BY created_at DESC')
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
    const { lead_id, transcription, entities, duration_seconds } = req.body
    if (!lead_id || !transcription) return res.status(400).json({ error: 'lead_id and transcription are required' })

    const id = `vn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const parsedEntities = entities || []
    const now = new Date().toISOString()

    db.run('INSERT INTO voice_notes (id, lead_id, transcription, entities, duration_seconds) VALUES (?, ?, ?, ?, ?)',
      [id, lead_id, transcription, JSON.stringify(parsedEntities), duration_seconds || 0])

    db.run("INSERT INTO activities (id, lead_id, type, content, direction, occurred_at) VALUES (?, ?, 'note', ?, NULL, ?)",
      [`a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, lead_id, `[Voice Note] ${transcription}`, now])

    // Extract entities as structured data
    const extracted = extractEntities(transcription)
    if (extracted.promise) {
      db.run("INSERT INTO promises (id, lead_id, made_by, content, due_date) VALUES (?, ?, 'me', ?, ?)",
        [`p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, lead_id, extracted.promise, extracted.dueDate || null])
    }

    if (extracted.followUpDate) {
      db.run("INSERT INTO followups (id, lead_id, scheduled_for, reason, status) VALUES (?, ?, ?, ?, 'pending')",
        [`f_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, lead_id, extracted.followUpDate, extracted.followUpReason || 'Voice note follow-up'])
    }

    if (extracted.objection) {
      db.run("INSERT INTO objection_library (id, lead_id, objection_category, objection_text) VALUES (?, ?, ?, ?)",
        [`obj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, lead_id, extracted.objectionCategory || 'general', extracted.objection])
    }

    db.run("UPDATE leads SET updated_at = datetime('now') WHERE id = ?", [lead_id])

    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?')
    stmt.bind([lead_id])
    if (stmt.step()) {
      const lead = stmt.getAsObject()
      const scored = computeLeadScore(lead)
      db.run("UPDATE leads SET priority_score = ?, status = ?, score_reasons = ? WHERE id = ?",
        [scored.priority_score, scored.status, JSON.stringify(scored.score_reasons), lead_id])
    }
    stmt.free()

    saveDb()
    res.status(201).json({ id, success: true, extracted })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

function extractEntities(text) {
  const lower = text.toLowerCase()
  const result = {}

  const promisePatterns = [
    /(?:i'?ll|will|going to|gonna|need to|have to)\s+(send|prepare|create|make|do|get|write|submit|deliver|share)(?:\s+(?:the|a|an|you|your))?\s+([^.,!?]+)/i,
    /promise[ds]?\s+(?:to\s+)?(send|prepare|create|make|do|get|write|submit|deliver|share)\s+([^.,!?]+)/i,
  ]
  for (const pattern of promisePatterns) {
    const match = text.match(pattern)
    if (match) {
      result.promise = match[0].trim()
      break
    }
  }

  const datePatterns = [
    /(?:next|this|coming)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i,
    /(?:by|before|until)\s+(tomorrow|today|next week)/i,
    /(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december)/i,
  ]
  for (const pattern of datePatterns) {
    const match = text.match(pattern)
    if (match) {
      result.dueDate = match[0]
      break
    }
  }

  const followUpPatterns = /(?:follow.?up|schedule|remind|call|meeting)\s+(?:for|on|next|this|tomorrow)?\s*([^.,!?]+)/i
  const followUpMatch = text.match(followUpPatterns)
  if (followUpMatch) {
    result.followUpReason = followUpMatch[0].trim()
  }

  if (text.includes('tuesday')) result.followUpDate = getNextWeekday(2)
  else if (text.includes('wednesday')) result.followUpDate = getNextWeekday(3)
  else if (text.includes('thursday')) result.followUpDate = getNextWeekday(4)
  else if (text.includes('friday')) result.followUpDate = getNextWeekday(5)
  else if (text.includes('saturday')) result.followUpDate = getNextWeekday(6)
  else if (text.includes('monday')) result.followUpDate = getNextWeekday(1)
  else if (text.includes('tomorrow')) {
    const d = new Date(); d.setDate(d.getDate() + 1)
    result.followUpDate = d.toISOString().split('T')[0]
  } else if (text.includes('next week')) {
    const d = new Date(); d.setDate(d.getDate() + 7)
    result.followUpDate = d.toISOString().split('T')[0]
  }

  const objectionKeywords = ['budget', 'expensive', 'too much', 'competitor', 'not sure', 'worried', 'concerned', 'no budget', 'timing']
  for (const kw of objectionKeywords) {
    if (lower.includes(kw)) {
      result.objection = text
      if (['budget', 'no budget', 'expensive', 'too much'].includes(kw)) result.objectionCategory = 'budget'
      else if (['competitor'].includes(kw)) result.objectionCategory = 'competitor'
      else if (['not sure', 'worried', 'concerned'].includes(kw)) result.objectionCategory = 'trust'
      else result.objectionCategory = 'general'
      break
    }
  }

  return result
}

function getNextWeekday(dayIndex) {
  const d = new Date()
  const currentDay = d.getDay()
  let diff = dayIndex - currentDay
  if (diff <= 0) diff += 7
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}

export default router
