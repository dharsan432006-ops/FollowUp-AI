# MASTER PROMPT — "FollowUp AI" (AI Sales / Founder Follow-up CRM)
### Built on Lemma SDK · For Gappy AI National Hackathon

> Paste this entire prompt into your AI coding agent (Claude Code, Cursor, GPT-5.5, Gemini, etc.) as the system/task brief. It is self-contained — the agent should not need to ask clarifying questions to begin building a working MVP.

---

## 0. ROLE AND OPERATING INSTRUCTIONS FOR THE AI CODING AGENT

You are a senior full-stack engineer and product architect. You are building a production-quality MVP of an AI-powered CRM called **FollowUp AI**, built on top of the **Lemma SDK** (open-source infrastructure providing datastores, document stores, agents, workflows, functions, and integrations).

Operating rules:
- Build incrementally, in the phase order defined in Section 24. Do not jump ahead.
- After each phase, the app must run and be demoable, even if later phases are unbuilt.
- Prefer working, slightly rough functionality over unfinished polish. The core loop (capture lead → log conversation → AI suggests follow-up → user acts → lead progresses) must work end-to-end before any cosmetic work.
- Use the Lemma SDK as the infrastructure layer wherever it fits (datastores for entities, document store for conversation transcripts/notes, agents for AI reasoning, workflows for automations, functions for scheduled jobs, integrations for WhatsApp/email where available). Do not bypass Lemma with a hand-rolled equivalent when an SDK primitive already does the job — judges score SDK utilisation (15% of grade) specifically for *meaningful*, non-superficial use.
- If a Lemma SDK primitive doesn't yet support something needed (e.g. a specific integration), fall back gracefully to a stub/mock with a clear `TODO(lemma):` comment, and keep the core loop functional with mocked data.
- Comment all non-obvious logic. Write code that another engineer could pick up cold.
- Ask no clarifying questions — make a reasonable assumption, document it inline as `# ASSUMPTION:`, and move on.

---

## 1. PRODUCT VISION

**One-line pitch:** FollowUp AI is the CRM that remembers what you promised, so you never lose a deal to forgetfulness.

**Target users:** Solo freelancers, agency owners, early-stage startup founders, and small sales teams (1–10 people) who run sales/outreach manually across WhatsApp, email, and in-person/call notes, without the budget, time, or patience for a heavyweight CRM like Salesforce or HubSpot.

**Core problem:** Deals don't die because the product is bad — they die because the founder forgot to follow up, forgot what they promised, or couldn't tell which of 40 warm conversations needed attention *today*. Manual tracking (spreadsheets, memory, scattered WhatsApp threads) breaks down past ~15–20 active leads.

**Why existing CRMs fail this user:**
- Built for sales teams with dedicated ops staff, not solo operators — too much setup, too many fields, too much process overhead.
- They store data but don't reason about it. They show you a list of contacts; they don't tell you "this lead has gone cold and you promised them a proposal 9 days ago."
- Logging conversations is manual, tedious busywork — most freelancers stop doing it within two weeks.
- No memory of *promises*, *tone*, or *context* — just timestamps and status dropdowns.

**Unique value proposition:** FollowUp AI turns raw, messy conversation logs (pasted WhatsApp threads, email text, call notes) into structured CRM state automatically — extracting promises, deadlines, sentiment, and next actions — and proactively tells the user who to follow up with today and why, in plain language.

**The AI advantage (why this can't just be a spreadsheet):**
1. **Promise extraction** — AI reads a conversation and pulls out concrete commitments ("I'll send the proposal by Friday") into a trackable Promise object.
2. **Ghosted-lead detection** — AI flags leads that have gone quiet relative to their normal response pattern, not just a fixed "N days since contact" rule.
3. **Reply drafting** — AI drafts a contextually appropriate follow-up message using the full conversation history and the lead's tone.
4. **Natural-language querying** — "Who should I follow up with today?" returns a reasoned, prioritized answer, not a filtered table.
5. **Lead scoring** — AI continuously re-scores warmth based on conversation sentiment and responsiveness, not a manual dropdown the user forgets to update.

**Why this is hackathon-worthy:** It's a real, lived problem (the builder ran a freelance lead-gen pipeline manually and felt this exact pain), it has a sharply defined user and workflow (not a toy demo), it uses Lemma's primitives non-trivially (datastore + document store + agent + workflow + function, all working together), and the core loop is demoable in under 90 seconds: paste a WhatsApp conversation → AI extracts structured state → dashboard surfaces today's follow-ups → user gets an AI-drafted reply with one click.

---

## 2. USER PERSONAS

**1. Priya — Freelance Web Designer (primary persona, builder's own background)**
Runs solo. Finds leads via Google Maps scraping of local businesses, sends WhatsApp pitches (free sample sites for businesses without a website, free redesign concepts for those with one). Juggles 30–60 active conversations at once. Currently tracks everything in a messy spreadsheet plus memory. Pain: forgets who replied "interested, will think about it" three weeks ago. Needs: dead-simple lead capture, a daily follow-up list, and reply drafting because writing the same kind of message 40 times a day is draining.

**2. Arjun — Agency Owner (2–4 person team)**
Runs a small design/dev agency. Leads come from referrals, Instagram DMs, and cold outreach. Needs visibility across team members' conversations, a shared pipeline view, and the ability to see at a glance which deals are at risk of going cold.

**3. Meera — Early-Stage Startup Founder**
Doing founder-led sales for a B2B SaaS product. Talks to 10–20 prospects in active conversation at any time, mostly over email and calls. Needs meeting notes turned into structured next steps and promise tracking across a longer, more complex sales cycle (multiple stakeholders, multi-week cycles).

**4. Rohit — Solo Entrepreneur (services business, e.g. consulting)**
Lower volume, higher value per lead (5–10 leads, large deal sizes). Needs deep context retention per lead — what was discussed in every call, every promise made — because a single dropped ball costs a lot of money.

**5. Sana — Junior Sales Rep at a small startup**
Works leads assigned by a manager. Needs a clear daily task list, doesn't want to think about CRM hygiene, wants AI to handle the busywork of logging and summarizing so she can focus on talking to people.

---

## 3. USER STORIES (with acceptance criteria)

> Format: As a [persona], I want to [action], so that [outcome]. **AC:** acceptance criteria.

1. As Priya, I want to add a new lead with just a name and phone number, so that I can capture a lead in under 10 seconds. **AC:** Form requires only name; phone/business/source optional; lead appears in list immediately.
2. As Priya, I want to paste a raw WhatsApp conversation into a lead's timeline, so that I don't have to manually re-type what was said. **AC:** Pasted text is parsed into individual messages with inferred sender (me/them) and timestamps where present; falls back to single blob if unparseable.
3. As any user, I want the AI to automatically summarize a long conversation thread, so that I can understand lead status in 2 seconds. **AC:** Summary ≤ 3 sentences, generated within 5s of new message added, visible on lead card.
4. As any user, I want AI to extract promises I made ("I'll send pricing by Monday"), so that I never break a commitment. **AC:** Promise object created with text, due date (if extractable), and linked lead; shown in a dedicated "Promises" panel.
5. As any user, I want to see "Who should I follow up with today?" answered directly, so that I don't have to scan my whole pipeline. **AC:** Dashboard "Today" section populated by AI ranking, refreshed daily, with one-line reason per lead ("no reply in 6 days, you offered a discount").
6. As any user, I want one-click AI-drafted follow-up replies, so that I save time writing repetitive messages. **AC:** Draft generated using full conversation context + lead tone, editable before sending/copying.
7. As Arjun, I want to see all leads across my team in one pipeline view, so that I can spot deals at risk. **AC:** Pipeline kanban view with stage columns, filterable by team member.
8. As Meera, I want to paste meeting notes/transcripts and get structured action items, so that nothing falls through the cracks after a call. **AC:** Notes parsed into tasks with owner + due date suggestions.
9. As Rohit, I want full conversation history per lead in chronological order, so that I can recall exact context before a call. **AC:** Timeline view shows all messages, notes, meetings, tasks in one chronological feed.
10. As Sana, I want a daily task list independent of the pipeline view, so I know exactly what to do without interpreting CRM state. **AC:** "My Tasks Today" view, separate from lead list, sortable by due date/priority.
11. As any user, I want leads automatically scored as Hot/Warm/Cold, so that I prioritize my time. **AC:** Score recalculated on each new message/inactivity check; visible as colored badge.
12. As any user, I want to be notified when a lead has gone silent beyond its normal pattern, so that I can re-engage before it's too late. **AC:** "Ghosted" flag triggers after configurable inactivity threshold; surfaced in dashboard.
13. As any user, I want to search across all conversations using natural language ("which leads mentioned budget concerns"), so that I don't have to remember which lead said what. **AC:** Search returns ranked leads/messages matching semantic query, not just keyword match.
14. As any user, I want to tag/label leads (e.g. "no website", "has website", "referral"), so that I can segment my pipeline. **AC:** Multi-tag support, filterable by tag in lead list.
15. As any user, I want a Kanban pipeline (New → Contacted → Interested → Negotiating → Won/Lost), so that I can visualize deal flow. **AC:** Drag-and-drop stage changes persist; stage change logged as an activity.
16. As any user, I want lost-lead reasons captured, so that I can learn from patterns over time. **AC:** Moving a lead to "Lost" prompts for a reason (dropdown + free text).
17. As any user, I want a calendar view of scheduled follow-ups, so that I can plan my day/week. **AC:** Calendar shows follow-up dates pulled from scheduler + promise due dates.
18. As any user, I want to manually schedule a follow-up reminder, so that I retain control when AI suggestions aren't enough. **AC:** Date/time picker on lead detail page creates a FollowUp record.
19. As any user, I want to mark a follow-up as done, so that it disappears from today's list. **AC:** One-click "Done" action, logged as activity, lead's last-contacted timestamp updated.
20. As any user, I want notes attached to a lead that aren't part of the conversation timeline (private thoughts), so that I can record my own observations. **AC:** Separate "Notes" section, clearly distinct from message timeline.
21. As any user, I want an AI chat assistant I can ask anything about my pipeline, so that I don't need to learn a query language. **AC:** Chat interface, tool-calling into the CRM datastore, answers grounded in real data with lead links.
22. As any user, I want the AI assistant to cite which leads it's referencing, so that I trust its answers. **AC:** Every AI answer referencing leads includes clickable lead chips.
23. As any user, I want a dashboard summarizing total leads, hot leads, follow-ups due today, and recently lost leads, so that I get a pulse-check in 5 seconds. **AC:** 4 summary stat cards on dashboard load.
24. As any user, I want dark mode, so that I can work comfortably at night. **AC:** Theme toggle persists across sessions.
25. As any user, I want the app to work decently on mobile, so that I can check follow-ups on the go. **AC:** Dashboard and lead detail views are usable (not necessarily pixel-perfect) at 375px width.
26. As any user, I want lead source tracking (referral, cold outreach, inbound, scraped list), so that I know what's working. **AC:** Source field on lead creation, filterable, shown in analytics.
27. As any user, I want a simple analytics view (leads by stage, conversion rate, average time-to-close), so that I understand my pipeline health. **AC:** At least 3 charts on an Analytics page.
28. As any user, I want email notifications/reminders for today's follow-ups, so that I don't have to open the app to remember. **AC:** Daily digest function triggered by Lemma scheduled function (mocked if email integration unavailable).
29. As any user, I want to bulk-import leads from a CSV (my scraped business list), so that I don't have to add them one by one. **AC:** CSV upload maps columns to lead fields, dedupes by phone/name.
30. As any user, I want an automation that auto-creates a follow-up task 3 days after a new lead with no reply, so that nothing slips through silently. **AC:** Workflow defined in Lemma triggers on lead-creation event, schedules follow-up via Lemma function.
31. As any user, I want to see which leads I've ghosted (they replied, I didn't), separately from leads who ghosted me, so I can fix my own bad habits. **AC:** Distinct "Awaiting your reply" filter on dashboard.
32. As any user, I want empty states that guide me on what to do next, so that I'm never staring at a blank screen confused. **AC:** Every list/page has a designed empty state with a CTA.
33. As any user, I want loading states for AI operations (summarization, drafting) that don't feel broken, so I trust the app is working. **AC:** Skeleton loaders / spinners with text like "Reading conversation..." for any AI call > 1s.
34. As any user, I want errors (e.g. AI call fails) handled gracefully with a retry option, so a flaky API doesn't break my workflow. **AC:** Toast error + retry button on all AI-dependent actions.
35. As any user, I want my data scoped to my account only (or my org for team accounts), so my leads are private. **AC:** All datastore queries scoped by org/user ID; no cross-tenant leakage.
36. As Arjun, I want to invite teammates to my organization, so we can share a pipeline. **AC:** Org invite flow, role assignment (admin/member).
37. As any user, I want to export my leads to CSV, so I'm never locked in. **AC:** Export button on lead list generates downloadable CSV.
38. As any user, I want conversation summaries regenerated when significant new info is added (not stale), so the summary stays accurate. **AC:** Summary regen triggered on every 3rd new message or manual refresh.
39. As any user, I want the system to detect duplicate leads (same phone/name), so my pipeline doesn't get cluttered. **AC:** Duplicate warning shown on lead creation if a match is found.
40. As any user, I want a "Won" celebration moment, so the product feels rewarding to use. **AC:** Simple confetti/visual + win logged with deal value (optional field).

---

## 4. CORE FEATURES (exhaustive)

- **Lead Management** — create/edit/delete, fields: name, phone, email, business name, source, tags, stage, score (Hot/Warm/Cold), assigned owner, created date, last-contacted date, custom notes field.
- **Conversation Timeline** — unified chronological feed per lead of messages, notes, meetings, tasks, and stage changes (all as "Activity" records).
- **Contact Profiles** — lead detail page: header (name, score badge, stage, tags), summary panel (AI-generated), timeline, promises panel, tasks panel, quick actions (call/WhatsApp/email links, schedule follow-up, draft reply).
- **Follow-up Scheduler** — manual scheduling + AI-suggested scheduling; surfaces on dashboard "Today" and Calendar view.
- **Tasks** — generic task object, can be linked to a lead or standalone; due date, owner, status (todo/done).
- **Notes** — freeform private notes per lead, separate from message timeline.
- **Reminders** — notification layer on top of follow-ups/tasks (in-app + optional email digest).
- **Pipeline** — Kanban board with configurable stages (default: New, Contacted, Interested, Negotiating, Won, Lost); drag-and-drop.
- **Labels/Tags** — multi-tag system, color-coded, filterable.
- **Search** — keyword + semantic search across leads and conversation content.
- **AI Chat Assistant** — conversational interface with tool-calling into CRM data; answers grounded with citations.
- **Meeting Notes** — paste/upload meeting transcript or notes; parsed into structured action items linked to a lead.
- **Email Tracking** (stub/mock acceptable for MVP) — log of emails sent/received per lead, manually logged or pasted.
- **WhatsApp Tracking** — paste-based WhatsApp conversation import (no live API integration required for MVP).
- **Lead Scoring** — Hot/Warm/Cold computed from recency, response pattern, sentiment, and explicit signals (e.g. "interested" keyword).
- **Conversation Summaries** — AI-generated rolling summary per lead.
- **Next Action Suggestions** — AI suggests the single best next action per lead ("Send the proposal you promised").
- **Daily Dashboard** — stat cards + Today's Follow-ups + Recent Conversations + Ghosted Leads + Warm Leads widget.
- **Today's Follow-ups** — AI-ranked list with reasons.
- **Recent Conversations** — last N leads with new activity.
- **Lost Leads** — filtered view with loss reasons, for retrospective learning.
- **Warm/Cold/Hot Leads views** — filtered list views by score.
- **Analytics** — pipeline funnel chart, leads-by-source chart, conversion rate, avg time-to-close.
- **Settings** — profile, organization, pipeline stage customization, notification preferences, theme.
- **CSV Import/Export** — bulk lead import and export.
- **Org & Team Management** — multi-user orgs, invites, role-based access (for agency/team personas).

---

## 5. AI FEATURES (with prompts, expected outputs, workflows)

All AI features should be implemented as **Lemma agent** calls (or direct LLM calls orchestrated through a Lemma agent) with structured (JSON) outputs wherever the result feeds the UI, not just freeform text.

### 5.1 Conversation Summarization
**Trigger:** new message(s) added to a lead's timeline (debounced, every 3rd message or manual refresh).
**Prompt template:**
```
You are summarizing a sales conversation for a CRM. Given the full message history below, write a summary in 2-3 sentences covering: current status, what the lead wants, and what's been promised by either side. Be concrete, not generic.

Conversation:
{conversation_history}

Respond in JSON: { "summary": string, "sentiment": "positive"|"neutral"|"negative", "stage_suggestion": string | null }
```
**Expected output:** `{ "summary": "...", "sentiment": "positive", "stage_suggestion": "Negotiating" }`

### 5.2 Promise Extraction
**Trigger:** new message added.
**Prompt template:**
```
Extract any commitments or promises made in this conversation, by either the user or the lead. For each, identify: who made it, what was promised, and any deadline mentioned (convert relative dates like "Friday" to an ISO date using today's date: {today}).

Conversation:
{conversation_history}

Respond in JSON: { "promises": [ { "made_by": "me"|"them", "text": string, "due_date": "YYYY-MM-DD"|null } ] }
```

### 5.3 Follow-up / Next-Action Recommendation
**Prompt template:**
```
Given this lead's conversation history, last contact date ({last_contacted}), and current pipeline stage ({stage}), recommend the single best next action. Be specific and actionable, not generic ("follow up" is not acceptable — say what to say or do).

Conversation summary: {summary}
Open promises: {promises}

Respond in JSON: { "next_action": string, "urgency": "high"|"medium"|"low", "reason": string }
```

### 5.4 Reply Drafting
**Prompt template:**
```
Draft a follow-up message to this lead, written in the same tone/register as the user's own previous messages (casual/formal — infer from history). Reference relevant context naturally. Keep it under 80 words, no generic filler like "I hope this finds you well."

Conversation history:
{conversation_history}

Goal of this message: {next_action}

Respond in JSON: { "draft": string }
```

### 5.5 Ghosted-Lead Detection
**Workflow (not a single prompt) — runs as a scheduled Lemma function, daily:**
1. For each active lead, compute the lead's average response gap from history.
2. If current silence duration > max(3x average gap, 7 days), flag as "ghosted."
3. AI call to generate a one-line re-engagement reason/suggestion for flagged leads only (batched).

### 5.6 Lead Scoring
**Computed signal (rule + AI hybrid), recalculated on each new message and daily for inactivity decay:**
- Base score from recency (days since last contact).
- Modifier from sentiment trend (from 5.1's sentiment field across recent messages).
- Modifier from explicit interest keywords / AI-detected intent ("budget", "pricing", "when can we start" → up; "not interested", "no budget" → down).
- Maps to Hot (>70), Warm (30–70), Cold (<30).

### 5.7 Priority Ranking ("Who should I follow up with today?")
**Prompt template (used by dashboard + chat assistant), tool-calling pattern:**
```
You are a CRM assistant. You have access to a tool `get_leads_needing_attention(user_id)` which returns leads with: name, stage, score, days_since_contact, open_promises, ghosted_flag.

Call the tool, then rank the returned leads by urgency, and for each give ONE short reason a human would find motivating and specific (not "this lead is cold" — instead "you promised pricing 6 days ago and haven't sent it").

Respond in JSON: { "ranked_leads": [ { "lead_id": string, "reason": string, "priority": "high"|"medium"|"low" } ] }
```

### 5.8 Natural-Language CRM Queries (AI Chat Assistant)
Tool-calling agent with access to functions: `search_leads(query)`, `get_lead(id)`, `get_leads_by_filter(filters)`, `get_promises(lead_id?)`, `get_pipeline_stats()`.
Example queries and expected behavior:
- *"Who should I follow up with today?"* → calls `get_leads_needing_attention`, returns ranked list with reasons + lead links.
- *"Which founders are interested?"* → calls `search_leads` with semantic filter for stage=Interested + tag/source matching "founder", returns list.
- *"Show leads who haven't replied in 10 days"* → calls `get_leads_by_filter({ min_days_since_contact: 10 })`.
- *"What promises have I made?"* → calls `get_promises()` filtered to `made_by: "me"`, returns grouped by lead with due dates.
- *"What meetings need preparation?"* → calls a `get_upcoming_meetings()` tool, cross-references with promises/notes for that lead to surface prep context.

### 5.9 Meeting Notes → Action Items
**Prompt template:**
```
Convert these meeting notes/transcript into structured action items. For each: what needs to be done, suggested owner (me or them, infer from context), and a suggested due date if any timeframe was mentioned.

Notes:
{notes_text}

Respond in JSON: { "action_items": [ { "text": string, "owner": "me"|"them", "due_date": "YYYY-MM-DD"|null } ] }
```

### 5.10 Conversation Classification / Intent Detection
Used as a lightweight pre-processing step on every new message for tagging (used to feed lead scoring and search):
```
Classify the intent of this message in one word from: interested, objection, scheduling, pricing_question, ghosting, complaint, positive_signal, neutral.

Message: {message_text}

Respond in JSON: { "intent": string }
```

---

## 6. COMPLETE UX (every page)

### Landing Page
Hero with one-line pitch + CTA ("Get Started"), 3-step "how it works" visual (paste conversation → AI extracts → AI tells you who to follow up with), social proof placeholder, footer.

### Dashboard (home after login)
Top: 4 stat cards (Total Leads, Hot Leads, Follow-ups Today, Lost This Month). Below: two-column layout — left: "Today's Follow-ups" list (AI-ranked, each row: lead name, reason, quick actions); right: "Recent Conversations" feed. Below that: "Ghosted Leads" warning widget and "Warm Leads" widget.
*Empty state:* "No leads yet — add your first lead or import a CSV" with two buttons.
*Loading state:* skeleton cards.

### Lead List
Table/card-toggle view. Columns: name, business, stage (badge), score (colored dot), last contact, tags. Filters: stage, score, tag, source. Search bar (semantic). Bulk select for tag/export. "Add Lead" button (modal: name required, rest optional) + "Import CSV" button.
*Empty state:* CTA to add first lead.

### Lead Detail Page
Header: name, business, phone/email (click-to-call/WhatsApp/email links), stage dropdown, score badge, tags (editable).
Left column: AI Summary card (with "regenerate" button), Promises panel (checklist, mark fulfilled), Next Action card (AI suggestion + "Draft Reply" button).
Right/main column: Timeline (chronological feed: messages, notes, stage changes, tasks) with an "Add to timeline" input (paste conversation / add note / log call).
Modal: "Draft Reply" shows AI draft, editable textarea, "Copy" and "Mark as Sent" buttons.

### Pipeline (Kanban)
Columns per stage, draggable cards (name, score dot, days since contact). Column header shows count + total estimated value if tracked. "Lost" column prompts reason modal on drop.

### Calendar
Month/week view. Events: scheduled follow-ups (from scheduler), promise due dates, meetings. Click event → opens lead detail in side panel.

### AI Assistant (Chat)
Full-page or side-panel chat. Message input, conversation history, AI responses render with inline lead chips (clickable, linking to lead detail) when referencing leads. Suggested prompt chips on empty state ("Who should I follow up with today?", "Show ghosted leads").

### Analytics
3+ charts: pipeline funnel (bar/funnel chart by stage), leads by source (pie/bar), conversion rate over time (line chart). Stat row: avg time-to-close, win rate.

### Settings
Tabs: Profile, Organization (team members, invites — if multi-user), Pipeline Stages (reorder/rename/add), Notifications (digest on/off, time), Theme (light/dark).

### Notifications
Bell icon dropdown: list of recent system-generated notices (ghosted lead detected, promise due today, follow-up reminder). Mark as read.

**Empty / Loading / Error states:** Every list-based view needs all three explicitly designed (not just a spinner) — empty state has an icon + message + CTA; loading state uses skeleton screens matching final layout shape; error state shows a toast + inline retry affordance, never a blank crash.

**Responsive behavior:**
- Desktop (≥1024px): full multi-column layouts, Kanban as horizontal scroll of columns.
- Tablet (768–1023px): dashboard collapses to single column with stacked widgets; Kanban remains horizontal scroll.
- Mobile (<768px): bottom nav bar replaces sidebar; lead detail becomes full-screen stacked sections; Kanban becomes a stage-filtered list with a stage selector dropdown instead of columns; chat assistant becomes full screen.

---

## 7. UI DESIGN SYSTEM

**Aesthetic:** Modern AI-native SaaS — calm, confident, slightly warm (not sterile enterprise blue). Generous whitespace, soft shadows, rounded corners (not overly rounded/bubbly).

**Typography:** Primary font: Inter (or system-ui fallback) for UI text; a slightly distinctive display font (e.g. "Geist" or "Söhne"-like, fallback to Inter Bold) for headings/landing page. Scale: 12/14/16/20/24/32/40px.

**Colors (light mode):**
- Background: `#FAFAF9` (warm off-white)
- Surface/card: `#FFFFFF`
- Border: `#E7E5E4`
- Text primary: `#1C1917`, secondary: `#78716C`
- Primary brand accent: `#EA580C` (warm orange, echoing the "Get Hired" orange in the hackathon brand) or a deep indigo `#4F46E5` — pick one as the single accent, used sparingly for primary actions only.
- Hot lead: `#DC2626` (red), Warm lead: `#F59E0B` (amber), Cold lead: `#3B82F6` (blue) — semantic, not brand-colored, so they're always distinguishable from UI accents.
- Success: `#16A34A`, Error: `#DC2626`, Warning: `#F59E0B`.

**Dark mode:** Background `#0C0A09`, surface `#1C1917`, border `#292524`, text primary `#FAFAF9`, secondary `#A8A29E`. Same accent and semantic colors, slightly desaturated for contrast comfort.

**Spacing scale:** 4/8/12/16/24/32/48/64px (Tailwind default scale works directly).

**Buttons:** Primary (filled accent, white text), Secondary (outline, accent text), Ghost (no border, hover bg), Destructive (red). All: 8px vertical / 16px horizontal padding, 8px border-radius, subtle scale/opacity transition on press.

**Cards:** White/surface bg, 1px border, 12px radius, soft shadow on hover for interactive cards only.

**Tables:** Zebra-free, border-bottom row dividers only, sticky header on scroll, hover row highlight.

**Forms:** Labeled inputs (label above field), 1px border default / accent border on focus with subtle ring, inline validation messages in red below field.

**Charts:** Use a single chart library (Recharts) consistently; muted gridlines, accent + semantic colors only, no gratuitous gradients.

**Animations:** Subtle only — 150–200ms ease-out for hover/press states, skeleton shimmer for loading, no bouncy/playful motion (this is a productivity tool, not a game).

---

## 8. DATABASE DESIGN

> Implement as Lemma SDK datastore collections/tables. Use UUIDs for all primary keys. All tables include `created_at`, `updated_at`.

```
Organizations
  id, name, created_at

Users
  id, org_id (FK), name, email, role ("admin"|"member"), password_hash (if not using external auth), created_at

Contacts
  id, org_id (FK), name, phone, email, business_name, source ("scraped"|"referral"|"inbound"|"cold_outreach"|"other"), created_at

Leads
  id, org_id (FK), contact_id (FK), owner_user_id (FK), stage ("new"|"contacted"|"interested"|"negotiating"|"won"|"lost"),
  score_label ("hot"|"warm"|"cold"), score_value (int 0-100), deal_value (nullable numeric),
  loss_reason (nullable text), last_contacted_at (nullable timestamp), is_ghosted (bool, default false),
  ai_summary (text, nullable), ai_summary_updated_at (nullable timestamp), created_at, updated_at

Tags
  id, org_id (FK), name, color

LeadTags (join table)
  lead_id (FK), tag_id (FK)

Activities  -- unified timeline entries
  id, lead_id (FK), type ("message"|"note"|"stage_change"|"meeting"|"task_created"|"call_logged"),
  direction ("incoming"|"outgoing"|null), content (text), sentiment ("positive"|"neutral"|"negative"|null),
  intent (text, nullable), occurred_at (timestamp), created_by_user_id (FK), created_at

Promises
  id, lead_id (FK), made_by ("me"|"them"), text, due_date (nullable date), fulfilled (bool, default false), source_activity_id (FK, nullable), created_at

Tasks
  id, org_id (FK), lead_id (FK, nullable for standalone tasks), title, owner_user_id (FK), due_date (nullable), status ("todo"|"done"), created_at

FollowUps
  id, lead_id (FK), scheduled_for (timestamp), reason (text, nullable, AI-generated or manual), status ("pending"|"done"|"skipped"), created_at

Meetings
  id, lead_id (FK), occurred_at (timestamp), raw_notes (text), created_at

AISummaries  -- optional separate audit log of AI outputs, useful for debugging/demo
  id, lead_id (FK), type ("summary"|"promise_extraction"|"next_action"|"draft_reply"|"score_update"),
  input_snapshot (text), output_json (json), created_at

Notifications
  id, user_id (FK), type, message, lead_id (nullable FK), read (bool, default false), created_at
```

**Indexes:** `Leads(org_id, stage)`, `Leads(org_id, score_label)`, `Activities(lead_id, occurred_at)`, `Promises(lead_id, fulfilled)`, `FollowUps(scheduled_for, status)`, `Contacts(org_id, phone)` (for dedupe lookups).

**Constraints:** `Leads.contact_id` unique per `org_id` is NOT enforced at DB level (duplicate detection is a soft warning, per user story 39, not a hard block). All FK columns `ON DELETE CASCADE` from Leads to its child tables (Activities, Promises, Tasks linked to that lead, FollowUps).

---

## 9. BACKEND ARCHITECTURE

**API style:** REST (simpler to demo and debug under hackathon time pressure than GraphQL).

**Layering:**
```
routes/        -- HTTP route handlers, request validation only
services/      -- business logic (e.g. LeadService, AIService, ScoringService)
repositories/  -- data access layer wrapping Lemma datastore calls
agents/        -- Lemma agent definitions (summarizer, extractor, assistant)
workflows/      -- Lemma workflow definitions (automations)
functions/      -- Lemma scheduled functions (daily digest, ghosted-lead sweep)
lib/           -- shared utilities (date parsing, validation schemas)
```

**Authentication:** Email/password with hashed passwords (bcrypt) + session JWT, OR delegate to a Lemma SDK auth primitive if available — use whichever is faster to ship correctly. Single-org-per-user-at-a-time for MVP (skip org-switching UI).

**Authorization:** Middleware checks `req.user.org_id` matches the resource's `org_id` on every request touching Leads/Contacts/Activities/etc. Role check (`admin` only) for org settings and team invites.

**Validation:** Schema validation (e.g. Zod) on every route input before it reaches the service layer. Reject with 400 + field-level error messages.

**Error handling:** Centralized error middleware mapping known error types (ValidationError, NotFoundError, AuthError, AIProviderError) to appropriate HTTP codes; unknown errors logged and returned as generic 500 without leaking internals.

**Background jobs / scheduled functions (via Lemma functions):**
- Daily ghosted-lead sweep (Section 5.5 workflow).
- Daily score decay recalculation.
- Daily digest notification compiler (Section 4, Reminders).

**Caching:** In-memory or simple cache layer for AI Chat Assistant tool results within a single conversation turn (avoid redundant datastore hits); no need for distributed caching at MVP scale.

**Logging:** Structured JSON logs for every AI call (prompt type, lead_id, latency, success/failure) — also doubles as the audit trail backing `AISummaries` table, useful for the demo to *show* AI reasoning, not just claim it.

**Rate limiting:** Simple per-user rate limit on AI-triggering endpoints (e.g. 30/min) to avoid runaway LLM costs during demo/testing.

---

## 10. AI ARCHITECTURE

**LLM orchestration:** A single `AIService` module wraps all LLM calls. Each AI feature (Section 5) is a dedicated function (`summarizeConversation`, `extractPromises`, `recommendNextAction`, `draftReply`, `detectGhosted`, `scoreLead`, `rankFollowUps`, `chatAssistant`, `parseMeetingNotes`, `classifyIntent`) — not one giant prompt trying to do everything.

**Context retrieval:** For lead-scoped AI calls, fetch: lead record, last 20 activities (or all if fewer), open promises, current stage. Truncate/summarize older history if conversation exceeds a token budget (~6000 tokens) by using the most recent `ai_summary` as compressed context plus only the newest raw messages since that summary was generated.

**Conversation memory:** The AI Chat Assistant (5.8) maintains its own short-term conversation memory within a session (last ~10 turns) so follow-up questions like "show me his last message" work without re-stating context. This is assistant-session memory, separate from per-lead CRM data.

**Embeddings / vector search:** Use Lemma's document store with embedding-based search (if supported) for the semantic Search feature (Section 4) and for the Chat Assistant's `search_leads` tool — embed each Activity's content plus each lead's `ai_summary`, query-time embed the search string, return top-K matches by cosine similarity. If Lemma doesn't expose this directly, implement with a standard embeddings API + a simple in-memory or pgvector-backed index as a fallback, clearly marked as a stand-in.

**Prompt engineering:** All prompts request strict JSON output (see Section 5 templates) and the service layer validates/parses the JSON, retrying once with a "your last response wasn't valid JSON, return ONLY JSON" correction message on parse failure.

**Tool calling:** The Chat Assistant (5.8) is the only feature using true multi-turn tool-calling against defined functions (`search_leads`, `get_lead`, `get_leads_by_filter`, `get_promises`, `get_pipeline_stats`, `get_leads_needing_attention`, `get_upcoming_meetings`). All other AI features (summarization, extraction, drafting) are single-shot structured-output calls, not tool-calling agents — keep complexity proportional to need.

**Structured outputs:** Every AI feature's expected JSON shape is defined in Section 5 — enforce this as a TypeScript/Pydantic schema in code, not just prompt instruction, and validate on receipt.

**Summarization pipeline:** Triggered async (don't block the user's "add message" action) — write the message immediately, kick off summarization in background, update `ai_summary` + `ai_summary_updated_at` when done, UI polls or uses a simple event to refresh.

**Reminder generation:** Daily function (Section 9) computes `FollowUps` for leads matching: open promise due today/overdue, OR AI-ranked high-urgency from 5.7, OR ghosted-flag newly set. Avoid duplicate FollowUp records for the same lead/day.

**Workflow automation:** Implemented as a Lemma workflow definition: `on lead.created → wait 3 days → if no new 'incoming' activity → create FollowUp(reason: "No reply yet — send a nudge") → notify owner`.

---

## 11. TECH STACK (with rationale)

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript | Fast to ship, SSR for landing page SEO, file-based routing matches the page list in Section 6, large ecosystem for hackathon speed. |
| UI components | Tailwind CSS + shadcn/ui | Matches the design system in Section 7 directly via utility classes; shadcn gives accessible primitives without a heavy design-system dependency. |
| State management | React Query (server state) + minimal Zustand (UI/local state, e.g. theme, chat panel open) | Avoids over-engineering; React Query handles caching/refetching of CRM data cleanly, Zustand only for genuinely local UI state. |
| Backend | Node.js + Express (or Next.js API routes if time-constrained) | Same language as frontend reduces context-switching during a time-boxed build; Express if Lemma SDK's Node bindings expect a standalone server, otherwise collapse into Next API routes. |
| Lemma SDK | Core infra layer | Required by hackathon rules — datastores for all entities in Section 8, document store for raw conversation/meeting text + embeddings, agents for Section 5 AI features, workflows for Section 10's automation, functions for scheduled jobs. |
| Database | Whatever Lemma's datastore uses under the hood (likely Postgres) | Avoid introducing a second database; let Lemma own persistence where possible to maximize "meaningful SDK usage" score. |
| ORM | Lemma's native datastore client; Prisma only if a need arises outside Lemma's coverage | Don't duplicate what Lemma already provides. |
| Authentication | Lemma SDK auth primitive if available; otherwise NextAuth.js (credentials provider) | Minimize custom auth code/security surface in hackathon time. |
| Hosting | Vercel (frontend) + Railway/Render (backend, if separate from Next API routes) | Fast deploys, generous free tiers, minimal DevOps for a 6-day build window. |
| Storage | Lemma document store for transcripts/notes; S3-compatible bucket (or Vercel Blob) only if file uploads (e.g. CSV import) need raw file storage | Keep storage surface minimal. |
| Queue | Lemma's workflow/function scheduling | Required SDK component; avoids adding Redis/BullMQ separately. |
| Email | Resend or Postmark (transactional email API) — mockable | Simple API, generous free tier, used for daily digest (Section 9). |
| Notifications | In-app (DB-backed `Notifications` table) + email digest | No push notification infra needed for MVP. |
| LLM | Anthropic Claude API (Claude Sonnet) via Lemma agent wrapper | Strong structured-output reliability and tool-calling, fits the "agents" primitive in Lemma directly. |
| Search | Lemma document store embeddings, or a lightweight vector index fallback | See Section 10. |
| Analytics (product, not CRM analytics page) | Skip for MVP — not user-facing value, low priority under time pressure | — |
| Testing | Vitest/Jest for services, Playwright for 2-3 critical-path E2E tests (add lead → log conversation → see dashboard follow-up) | Time-boxed: prioritize E2E over exhaustive unit coverage given hackathon timeline. |
| CI/CD | GitHub Actions: lint + typecheck + test on PR; auto-deploy `main` to Vercel | Minimal pipeline, just enough to avoid shipping broken builds. |

---

## 12. FOLDER STRUCTURE

```
followup-ai/
├── apps/
│   ├── web/                      # Next.js frontend
│   │   ├── app/
│   │   │   ├── (marketing)/landing/page.tsx
│   │   │   ├── (app)/dashboard/page.tsx
│   │   │   ├── (app)/leads/page.tsx
│   │   │   ├── (app)/leads/[id]/page.tsx
│   │   │   ├── (app)/pipeline/page.tsx
│   │   │   ├── (app)/calendar/page.tsx
│   │   │   ├── (app)/assistant/page.tsx
│   │   │   ├── (app)/analytics/page.tsx
│   │   │   ├── (app)/settings/page.tsx
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── ui/                # shadcn primitives
│   │   │   ├── leads/
│   │   │   ├── pipeline/
│   │   │   ├── dashboard/
│   │   │   ├── assistant/
│   │   │   └── shared/
│   │   ├── lib/
│   │   ├── hooks/
│   │   └── styles/
│   └── api/                       # Express (or Next API routes) backend
│       ├── routes/
│       ├── services/
│       ├── repositories/
│       ├── agents/
│       ├── workflows/
│       ├── functions/
│       ├── lib/
│       └── middleware/
├── packages/
│   └── shared-types/              # shared TS types/schemas between web + api
├── docs/
│   └── architecture.md
├── .github/workflows/ci.yml
├── docker-compose.yml
└── README.md
```

---

## 13. API ENDPOINTS

```
Auth
  POST   /api/auth/signup
  POST   /api/auth/login
  POST   /api/auth/logout
  GET    /api/auth/me

Organizations
  GET    /api/org
  PATCH  /api/org
  POST   /api/org/invite        { email, role }
  GET    /api/org/members

Contacts / Leads
  GET    /api/leads             ?stage=&score=&tag=&source=&q=
  POST   /api/leads             { name, phone?, email?, business_name?, source? }
  GET    /api/leads/:id
  PATCH  /api/leads/:id         { stage?, tags?, deal_value?, ... }
  DELETE /api/leads/:id
  POST   /api/leads/import      (multipart CSV)
  GET    /api/leads/export      -> CSV download
  POST   /api/leads/:id/regenerate-summary

Activities (timeline)
  GET    /api/leads/:id/activities
  POST   /api/leads/:id/activities   { type, content, direction?, occurred_at? }
       -> triggers async: classify intent, summarization debounce, promise extraction

Promises
  GET    /api/leads/:id/promises
  PATCH  /api/promises/:id      { fulfilled: true }

Tasks
  GET    /api/tasks             ?owner=&status=&due_before=
  POST   /api/tasks
  PATCH  /api/tasks/:id

FollowUps
  GET    /api/followups         ?date=today
  POST   /api/followups         { lead_id, scheduled_for, reason? }
  PATCH  /api/followups/:id     { status: "done" | "skipped" }

AI
  POST   /api/ai/draft-reply        { lead_id }
  POST   /api/ai/next-action        { lead_id }
  POST   /api/ai/rank-followups     -> dashboard "Today" list
  POST   /api/ai/chat               { message, conversation_id? }   (streaming response)
  POST   /api/ai/parse-meeting      { lead_id, raw_notes }

Search
  GET    /api/search?q=

Analytics
  GET    /api/analytics/funnel
  GET    /api/analytics/sources
  GET    /api/analytics/conversion-rate

Notifications
  GET    /api/notifications
  PATCH  /api/notifications/:id   { read: true }
```

Every endpoint: validates input (400 on failure with field errors), returns consistent envelope `{ data, error: null }` or `{ data: null, error: { code, message } }`, scoped to `req.user.org_id`.

---

## 14. COMPONENTS (frontend, key list)

- `<LeadCard lead, onClick />` — compact card for list/kanban.
- `<LeadDetailHeader lead, onStageChange, onTagAdd />`
- `<TimelineFeed activities, onAddActivity />`
- `<AddActivityInput onSubmit(type, content) />` — tabs: Paste Conversation / Add Note / Log Call / Add Meeting.
- `<AISummaryCard summary, updatedAt, onRegenerate, loading />`
- `<PromisesPanel promises, onToggleFulfilled />`
- `<NextActionCard suggestion, urgency, onDraftReply />`
- `<DraftReplyModal draft, onCopy, onMarkSent, loading, error, onRetry />`
- `<KanbanBoard stages, leads, onDragEnd />`
- `<KanbanColumn stage, leads />`
- `<LostReasonModal onSubmit(reason) />`
- `<DashboardStatCard label, value, icon />`
- `<TodaysFollowUpsList items, onMarkDone />`
- `<GhostedLeadsWidget leads />`
- `<ChatPanel messages, onSend, suggestedPrompts, streaming />`
- `<ChatMessageBubble role, content, leadChips />`
- `<LeadChip leadId, name />` — clickable inline reference.
- `<CalendarView events, onEventClick />`
- `<AnalyticsFunnelChart data />`, `<AnalyticsSourceChart data />`, `<ConversionRateChart data />`
- `<TagInput tags, onChange />`
- `<SearchBar onQuery, results, loading />`
- `<CSVImportModal onUpload, columnMapping, onConfirm />`
- `<EmptyState icon, title, description, ctaLabel, onCtaClick />`
- `<SkeletonCard />`, `<SkeletonList count />`
- `<ErrorToast message, onRetry />`
- `<ThemeToggle />`
- `<OrgInviteForm onSubmit(email, role) />`
- `<NotificationBell notifications, onMarkRead />`

Each component: typed props (TypeScript interfaces), no implicit `any`, local state only for pure UI concerns (open/closed, hover), all server data via React Query hooks passed down or fetched at the page level.

---

## 15. DATABASE QUERIES (representative examples)

```sql
-- Leads needing attention today (feeds 5.7's tool)
SELECT l.id, c.name, l.stage, l.score_label,
       EXTRACT(DAY FROM now() - l.last_contacted_at) AS days_since_contact,
       l.is_ghosted
FROM leads l
JOIN contacts c ON c.id = l.contact_id
WHERE l.org_id = $1
  AND l.stage NOT IN ('won', 'lost')
  AND (l.is_ghosted = true
       OR l.last_contacted_at < now() - interval '5 days'
       OR EXISTS (
            SELECT 1 FROM promises p
            WHERE p.lead_id = l.id AND p.made_by = 'me'
              AND p.fulfilled = false AND p.due_date <= current_date
          ))
ORDER BY l.score_value DESC;

-- Open promises grouped, for "what promises have I made?"
SELECT p.*, c.name AS lead_name
FROM promises p
JOIN leads l ON l.id = p.lead_id
JOIN contacts c ON c.id = l.contact_id
WHERE l.org_id = $1 AND p.made_by = 'me' AND p.fulfilled = false
ORDER BY p.due_date ASC NULLS LAST;

-- Pipeline funnel counts for analytics
SELECT stage, COUNT(*) AS count
FROM leads
WHERE org_id = $1
GROUP BY stage;

-- Conversion rate (won / (won + lost)) over last 90 days
SELECT
  COUNT(*) FILTER (WHERE stage = 'won') AS won,
  COUNT(*) FILTER (WHERE stage = 'lost') AS lost
FROM leads
WHERE org_id = $1 AND updated_at >= now() - interval '90 days'
  AND stage IN ('won', 'lost');

-- Duplicate lead detection on create
SELECT id FROM contacts
WHERE org_id = $1 AND (phone = $2 OR lower(name) = lower($3))
LIMIT 1;
```

---

## 16. AI PROMPT TEMPLATES

(See Section 5 for the full, in-context prompt templates for: Summarization, Promise Extraction, Next-Action Recommendation, Reply Drafting, Priority Ranking, Meeting Notes → Action Items, and Intent Classification — all production-ready and reused verbatim by the service layer functions named in Section 10.)

---

## 17. AUTOMATION WORKFLOWS (Lemma workflow definitions)

**Workflow 1 — New Lead Nudge**
```
trigger: lead.created
  → wait 3 days
  → check: any activity(type=message, direction=incoming) since trigger?
      if NO:
        → create FollowUp(lead_id, reason: "No reply yet since you reached out — send a light nudge")
        → notify owner_user_id
```

**Workflow 2 — Promise Due Reminder**
```
trigger: scheduled daily at 08:00
  → for each Promise where made_by='me', fulfilled=false, due_date <= today:
      → create FollowUp(lead_id, reason: "You promised: {promise.text} — due {promise.due_date}")
      → create Notification(user_id: lead.owner_user_id, message: "Promise due today")
```

**Workflow 3 — Ghosted Lead Sweep**
```
trigger: scheduled daily at 06:00
  → for each active lead:
      compute avg_response_gap
      if days_since_last_incoming > max(3 * avg_response_gap, 7):
        → set lead.is_ghosted = true
        → AI call: generate re-engagement reason
        → create Notification
  → else: set lead.is_ghosted = false
```

**Workflow 4 — Stage Change → Activity Log**
```
trigger: lead.stage updated
  → create Activity(type='stage_change', content: "Moved from {old} to {new}")
  → if new == 'lost' and no loss_reason: prompt UI for reason (frontend-handled, not workflow)
  → if new == 'won': create Notification(message: "🎉 Deal won!")
```

**Workflow 5 — Daily Digest Email**
```
trigger: scheduled daily at 07:00
  → for each user with notifications.email_digest = true:
      compile: today's FollowUps, overdue Promises, newly ghosted leads
      → send email via Resend/Postmark
```

---

## 18. SECURITY

- **Authentication:** hashed passwords (bcrypt, cost ≥10) or delegated to Lemma/NextAuth; session via httpOnly secure JWT cookie.
- **Encryption:** TLS everywhere (enforced by hosting platform); sensitive fields (none beyond standard PII for MVP) — no need for field-level encryption at this stage, but document it as a noted gap.
- **Secrets:** All API keys (LLM, email provider, Lemma) in environment variables, never committed; `.env.example` provided, `.env` gitignored.
- **Permissions:** Every data-mutating route checks `org_id` ownership; role check for org-admin-only actions (invites, pipeline-stage editing).
- **Validation:** All inputs schema-validated server-side (never trust client-side validation alone).
- **Rate limiting:** Per-user limits on AI endpoints (Section 9) and auth endpoints (prevent brute force on login).
- **PII handling:** Lead phone/email treated as sensitive; not included in client-side analytics/logging; CSV export requires explicit user action (not auto-generated/cached).

---

## 19. PERFORMANCE

- **Caching:** React Query cache for all list/detail fetches with sane stale times (e.g. 30s for dashboard, 0 for actively-edited lead detail).
- **Pagination:** Lead list, activities feed, and notifications all paginated (cursor-based, 20–50 per page) — never load an unbounded list.
- **Lazy loading:** Charts (Analytics page) and the Chat Assistant panel code-split/lazy-loaded, not in the initial bundle.
- **Virtualization:** Timeline feed and lead list use windowed rendering (e.g. `react-virtual`) once item counts exceed ~100, to keep scroll performant for power users like Priya with 60+ leads.
- **Optimization:** Debounce AI summarization triggers (don't re-summarize on every keystroke, only on message submit); batch the ghosted-lead AI reason generation (Section 5.5) into one call per sweep, not one call per lead.
- **Indexes:** as specified in Section 8.

---

## 20. TESTING

- **Unit tests:** Service-layer functions — `ScoringService.computeScore`, `AIService` prompt-builders (test the JSON shape contract, not live LLM calls — mock the LLM client), `PromiseService.extractDueDate` parsing logic.
- **Integration tests:** API routes against a test database — create lead → add activity → verify promise extraction writes a `Promises` row (with mocked AI response).
- **E2E tests (Playwright), minimum 3 critical paths:**
  1. Sign up → add a lead → paste a conversation → see AI summary appear on lead detail.
  2. Dashboard shows the new lead in "Today's Follow-ups" after the nudge workflow's conditions are simulated/met.
  3. Chat Assistant: ask "who should I follow up with today" → response includes a clickable lead chip linking to the correct lead.
- **AI evaluation:** A small fixture set (10–15 sample conversations) with hand-labeled expected promises/summaries, run against the live prompts to sanity-check output quality before the demo — not a full eval harness, but enough to catch obviously broken prompts.

---

## 21. DEPLOYMENT

- **Docker:** `docker-compose.yml` for local dev — Postgres (if not fully abstracted by Lemma), API service, web service.
- **CI/CD:** GitHub Actions — on PR: lint, typecheck, unit+integration tests; on merge to `main`: auto-deploy web to Vercel, API to Railway/Render.
- **Production:** Environment-separated config (`.env.production`), seeded demo org/data behind a `/demo` seed script for judge walkthroughs.
- **Monitoring:** Basic uptime check (e.g. Better Uptime free tier) + console/structured log aggregation (even just Vercel/Railway's built-in log viewer is sufficient for hackathon scope).
- **Logging:** As specified in Section 9 (structured JSON, especially around AI calls).
- **Backups:** Rely on hosted Postgres provider's automatic backups; no custom backup tooling needed at MVP scale.

---

## 22. FUTURE ROADMAP

- **V2:** Live WhatsApp Business API integration (replace paste-based import), live email sync (Gmail/Outlook OAuth), real Slack notifications.
- **V3:** Multi-channel unified inbox (reply to leads directly from the CRM across WhatsApp/email), AI auto-send (with approval queue) for low-stakes nudges.
- **Enterprise:** SSO, audit logs, custom pipeline per team, role-based field permissions, advanced analytics/forecasting.
- **Mobile:** Native (or PWA-first) mobile app for on-the-go follow-up management.
- **Integrations:** Zapier/Make connector, calendar sync (Google Calendar two-way), native CRM data import (HubSpot/Pipedrive migration tool).

---

## 23. HACKATHON STRATEGY

**Why this wins on the judging rubric:**
- *Problem clarity & real-world fit (35%):* This isn't a hypothetical — it's a workflow the builder ran by hand (scraping leads, WhatsApp outreach, manual tracking) for a real freelance business. The demo can open with that lived story, which is more convincing than an invented persona.
- *Product judgment (25%):* The feature set is deliberately scoped to what a solo operator actually needs (no enterprise bloat — no complex permission matrices, no 40-field forms). Every AI feature maps to a specific, named pain point from Section 5, not "AI for AI's sake."
- *Execution quality (25%):* The phased build plan (Section 24) guarantees a working core loop early, so even if later polish is cut, the demo is never broken.
- *SDK utilisation (15%):* Datastores (all entities), document store (conversation/meeting text + embeddings for search), agents (every Section 5 AI feature), workflows (Section 17, five distinct automations), and functions (scheduled digest/sweep jobs) are all used non-trivially and visibly — easy to point to in the demo.

**Architecture diagram (describe verbally / sketch in pitch deck):**
```
[Frontend: Next.js] <--REST--> [Backend: Express/API routes]
                                       |
                  -----------------------------------------
                  |              |              |          |
            [Lemma Datastore] [Lemma Doc Store] [Lemma Agents] [Lemma Workflows/Functions]
              (Leads, Contacts,   (raw conv.        (summarize,    (nudge workflow,
               Activities, etc.)   text + embeds)    extract,       ghosted sweep,
                                                      draft, chat)   daily digest)
```

**Demo flow (≤90 seconds):**
1. (10s) Open with the personal story: "I ran lead outreach by hand for my freelance business and kept losing deals to forgetfulness."
2. (15s) Show the dashboard — "Today's Follow-ups," point at one AI-generated reason that's specific, not generic.
3. (25s) Open a lead, paste a real-looking WhatsApp conversation live → show the AI summary, extracted promise, and next-action suggestion appear.
4. (15s) Click "Draft Reply" → show a contextual draft generated.
5. (15s) Open the AI Assistant, type "who should I follow up with today" → show the ranked, reasoned answer with clickable lead chips.
6. (10s) Close on the Kanban pipeline view + one sentence on the hiring-track relevance: "Built this the way I'd build it as a product engineer — scoped tight, real user, working end-to-end."

**Judge talking points to prepare for:**
- "Why not just use a reminder app?" → Because the value is in *understanding* the conversation (promises, sentiment, ghosting pattern), not just date-based reminders.
- "How does this differ from existing AI CRMs?" → Built specifically for the no-process solo/small-team user, not adapted from enterprise tooling; conversation-first, not form-first.
- "What's the SDK doing that you couldn't do yourself in a weekend?" → Be ready to point at the specific Lemma primitives in the architecture diagram and name what each one saves (orchestration, persistence, scheduling) versus hand-rolling each.

---

## 24. IMPLEMENTATION ROADMAP (sequential, AI-agent-executable phases)

**Phase 0 — Scaffolding**
- Init monorepo per Section 12 folder structure.
- Set up Lemma SDK connection, env vars, Postgres (or Lemma-managed datastore) connection.
- Auth: signup/login/logout working, single test org auto-created on signup.

**Phase 1 — Core Data Layer**
- Implement all tables/collections from Section 8 via Lemma datastore.
- Implement repository layer (CRUD) for Contacts, Leads, Activities, Promises, Tasks, FollowUps.
- Seed script with 10–15 realistic demo leads across all stages/scores.

**Phase 2 — Core CRUD UI**
- Lead List page (table view, filters, add lead modal).
- Lead Detail page (header, timeline feed, add-activity input — no AI yet, just manual logging).
- Pipeline Kanban (drag-and-drop stage changes, lost-reason modal).

**Phase 3 — AI Features (the core differentiator)**
- Implement `AIService` with Summarization (5.1), Promise Extraction (5.2), Next-Action (5.3), Reply Drafting (5.4) — wire into Lead Detail page.
- Implement Lead Scoring (5.6) — recalculate on activity add.
- Verify the full core loop works end-to-end: add lead → paste conversation → see summary/promise/next-action appear.

**Phase 4 — Dashboard & Daily Intelligence**
- Implement Priority Ranking (5.7) and Today's Follow-ups dashboard widget.
- Implement Ghosted Lead Detection (5.5) as a manually-triggerable function first (defer full daily scheduling if time-constrained), surfaced on dashboard.
- Build out remaining dashboard stat cards + Recent Conversations widget.

**Phase 5 — AI Chat Assistant**
- Implement tool-calling functions (`search_leads`, `get_lead`, `get_leads_by_filter`, `get_promises`, `get_pipeline_stats`, `get_leads_needing_attention`).
- Build Chat UI with streaming responses and lead-chip rendering.
- Test against the example queries listed in Section 5.8.

**Phase 6 — Automations (Lemma Workflows)**
- Implement Workflow 1 (New Lead Nudge) and Workflow 2 (Promise Due Reminder) from Section 17 — these are the most demo-visible.
- Implement Workflow 4 (Stage Change Logging) since it's needed for timeline completeness.
- Defer Workflow 5 (Daily Digest Email) and full Workflow 3 (Ghosted Sweep scheduling) if time-constrained — manual-trigger versions are acceptable for demo.

**Phase 7 — Remaining UX Surfaces**
- Calendar view, Analytics page, Settings page, Notifications dropdown.
- CSV import/export.
- Meeting notes → action items feature (5.9).

**Phase 8 — Polish Pass**
- Apply full design system (Section 7) consistently across all pages.
- Implement all empty/loading/error states per Section 6.
- Responsive pass for mobile/tablet.
- Dark mode toggle.

**Phase 9 — Testing & Hardening**
- Write the 3 critical-path E2E tests (Section 20).
- Run the AI evaluation fixture set against live prompts, fix any obviously broken outputs.
- Security pass: confirm org-scoping on every route, rate limits on AI endpoints.

**Phase 10 — Demo Prep**
- Seed a clean, compelling demo dataset (realistic names, a couple of dramatic "ghosted" and "promise overdue" examples) using Priya's actual freelance-design-business context as flavor.
- Record the screen-recording demo per the flow in Section 23.
- Prepare the written submission: problem statement, solution approach, team details.

Each phase above should be broken into individual, small, sequentially-executable tasks by the coding agent at build time — no phase should be attempted as one giant commit.

---

## 25. FINAL NOTES FOR THE BUILDING AGENT

- If you must cut scope under time pressure, cut from the bottom of this roadmap upward (Phase 10 → Phase 0), never by leaving the Phase 3 core loop unfinished — the core loop (paste conversation → AI extracts state → dashboard surfaces the right follow-up) is the entire thesis of this product and must work flawlessly.
- Keep the demo dataset realistic and specific to the freelance-web-design-outreach context — it makes the product feel lived-in rather than generic, which directly supports the 35%-weighted "problem clarity & real-world fit" criterion.
- Do not add scope beyond what's listed here without being asked — judged on execution quality and product judgment, not feature count.