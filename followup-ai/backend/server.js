import express from 'express'
import cors from 'cors'
import { initDb, saveDb } from './db.js'
import leadsRouter from './routes/leads.js'
import analyticsRouter from './routes/analytics.js'
import ingestRouter from './routes/ingest.js'
import activitiesRouter from './routes/activities.js'
import tasksRouter from './routes/tasks.js'
import followupsRouter from './routes/followups.js'
import notificationsRouter from './routes/notifications.js'
import objectionsRouter from './routes/objections.js'
import referralsRouter from './routes/referrals.js'
import automationRouter from './routes/automation.js'
import voiceNotesRouter from './routes/voice-notes.js'
import shareableLinksRouter from './routes/shareable-links.js'
import mapsRouter from './routes/maps.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.use((req, _res, next) => {
  req.saveDb = saveDb
  next()
})

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

app.use('/api/leads', leadsRouter)
app.use('/api/leads/:leadId/activities', activitiesRouter)
app.use('/api/analytics', analyticsRouter)
app.use('/api/ingest', ingestRouter)
app.use('/api/tasks', tasksRouter)
app.use('/api/followups', followupsRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/objections', objectionsRouter)
app.use('/api/referrals', referralsRouter)
app.use('/api/automation', automationRouter)
app.use('/api/voice-notes', voiceNotesRouter)
app.use('/api/share', shareableLinksRouter)
app.use('/api/maps', mapsRouter)

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`FollowUp AI backend running on http://localhost:${PORT}`)
  })
})
