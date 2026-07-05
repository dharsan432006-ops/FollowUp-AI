import initSqlJs from 'sql.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'followup.db')

let db = null
let SQL = null

export async function getDb() {
  if (db) return db
  SQL = await initSqlJs()
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }
  db.run('PRAGMA foreign_keys = ON')
  return db
}

export function saveDb() {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(DB_PATH, buffer)
}

export function safeParse(str, fallback) {
  try { return JSON.parse(str) } catch { return fallback }
}

export async function initDb() {
  const db = await getDb()
  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      business_name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT 'email',
      conversation_history TEXT DEFAULT '[]',
      last_contact_date TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      promised_action TEXT,
      promised_deadline TEXT,
      google_maps_data TEXT DEFAULT '{}',
      priority_score REAL NOT NULL DEFAULT 0,
      score_reasons TEXT DEFAULT '[]',
      ai_summary TEXT,
      ai_summary_updated_at TEXT,
      source TEXT NOT NULL DEFAULT 'manual',
      tags TEXT DEFAULT '[]',
      deal_value REAL,
      loss_reason TEXT,
      is_ghosted INTEGER NOT NULL DEFAULT 0,
      conversion_probability REAL DEFAULT NULL,
      ghost_score REAL DEFAULT NULL,
      best_contact_day TEXT DEFAULT NULL,
      best_contact_hour TEXT DEFAULT NULL,
      referral_source TEXT DEFAULT NULL,
      referred_by TEXT DEFAULT NULL,
      enrichment_signals TEXT DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      direction TEXT,
      sentiment TEXT,
      sentiment_score REAL DEFAULT NULL,
      intent TEXT,
      actor TEXT NOT NULL DEFAULT '',
      occurred_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS promises (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      made_by TEXT NOT NULL DEFAULT 'me',
      content TEXT NOT NULL,
      due_date TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      source_activity_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      lead_id TEXT REFERENCES leads(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      owner TEXT NOT NULL DEFAULT '',
      due_date TEXT,
      status TEXT NOT NULL DEFAULT 'todo',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS followups (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      scheduled_for TEXT NOT NULL,
      reason TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      occurred_at TEXT,
      raw_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      lead_id TEXT REFERENCES leads(id) ON DELETE CASCADE,
      read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS digest_log (
      id TEXT PRIMARY KEY,
      week_start TEXT NOT NULL,
      total_priority INTEGER NOT NULL DEFAULT 0,
      followed_up INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sent_messages (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      channel TEXT NOT NULL DEFAULT 'whatsapp',
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'sent',
      sent_at TEXT NOT NULL DEFAULT (datetime('now')),
      message_id TEXT
    );

    CREATE TABLE IF NOT EXISTS objection_library (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      objection_category TEXT NOT NULL,
      objection_text TEXT NOT NULL,
      successful_response TEXT,
      business_context TEXT,
      outcome TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sentiment_snapshots (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      activity_id TEXT REFERENCES activities(id) ON DELETE CASCADE,
      score REAL NOT NULL,
      trend REAL DEFAULT 0,
      momentum REAL DEFAULT 0,
      average REAL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      referred_by_lead_id TEXT REFERENCES leads(id) ON DELETE SET NULL,
      source TEXT,
      chain_position INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS automation_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      trigger_type TEXT NOT NULL,
      config TEXT NOT NULL DEFAULT '{}',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS voice_notes (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      transcription TEXT,
      entities TEXT DEFAULT '[]',
      duration_seconds REAL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shareable_links (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      is_active INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS objection_matches (
      id TEXT PRIMARY KEY,
      source_lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      matched_lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      objection_category TEXT NOT NULL,
      similarity_score REAL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(priority_score);
    CREATE INDEX IF NOT EXISTS idx_leads_ghosted ON leads(is_ghosted);
    CREATE INDEX IF NOT EXISTS idx_activities_lead ON activities(lead_id, occurred_at);
    CREATE INDEX IF NOT EXISTS idx_promises_lead ON promises(lead_id, status);
    CREATE INDEX IF NOT EXISTS idx_followups_date ON followups(scheduled_for, status);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read);
    CREATE INDEX IF NOT EXISTS idx_sent_messages_lead ON sent_messages(lead_id, sent_at);
    CREATE INDEX IF NOT EXISTS idx_objections_category ON objection_library(objection_category);
    CREATE INDEX IF NOT EXISTS idx_sentiment_lead ON sentiment_snapshots(lead_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_referrals_lead ON referrals(lead_id);
    CREATE INDEX IF NOT EXISTS idx_voice_notes_lead ON voice_notes(lead_id);
    CREATE INDEX IF NOT EXISTS idx_shareable_token ON shareable_links(token);
  `)
  saveDb()
}
