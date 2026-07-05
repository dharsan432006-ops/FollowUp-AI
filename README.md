# FollowUp AI

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Lemma SDK](https://img.shields.io/badge/Architecture-Lemma%20SDK-8b5cf6)](https://lemma.dev/)
[![Status](https://img.shields.io/badge/Status-Active%20Development-orange)]()

> The CRM that remembers what you promised, so deals don't die because someone forgot to follow up.

![FollowUp AI Dashboard](https://raw.githubusercontent.com/dharsan432006-ops/FollowUp-AI/3106124d6be355786b5566659b2024876c6b3850/Screenshot%202026-07-05%20203435.png)

---

## The 10-second version

You are not losing deals because you lack leads. You are losing them because somewhere in thread #47, you said *"I'll send pricing Friday"* — and Friday came and went while you were closing thread #12.

Most CRMs store that conversation. **FollowUp AI reads it, remembers the promise, and tells you before it becomes a broken one.**

---

## The problem this actually solves

A founder juggling 30–60 active conversations is not short on information. They are short on **recall**.

Every CRM on the market treats sales as a data-entry problem: log the contact, update the status, move to the next tab. That's not where deals die. Deals die in the gap between *"I said I'd follow up"* and *"I forgot I said that."*

FollowUp AI is built around a different loop entirely:

```
messy conversation  →  structured state  →  next best action
   (WhatsApp threads,     (promises, sentiment,    (who to contact today,
    notes, transcripts)    stage signals, urgency)   and what to say)
```

That loop — not another dashboard — is the product.

---

## Core experience

| Feature | What it actually does |
|---|---|
| **Conversation ingestion** | Paste a thread or notes directly — skip the manual retyping that kills CRM hygiene within a week |
| **Promise extraction** | Turns *"I'll send pricing Friday"* into a tracked commitment, so your own words stop disappearing into the scroll |
| **Today's follow-ups** | A ranked list of exactly who needs attention today — and *why* — not a blank list you have to interpret yourself |
| **Reply drafting** | Generates a follow-up in your voice, not a template that reads like a chatbot wrote it |
| **Ghosted-lead detection** | Flags leads gone quiet *relative to their own pattern* — before they politely vanish for good |
| **Lead scoring & pipeline views** | See what's actually hot, warm, or cold — without babysitting a status dropdown |
| **Analytics & summaries** | A fast pulse on conversion, source quality, and deal health without digging through raw logs |

![Pipeline and lead scoring view](https://raw.githubusercontent.com/dharsan432006-ops/FollowUp-AI/3106124d6be355786b5566659b2024876c6b3850/Screenshot%202026-07-05%20203515.png)

---

## Why this isn't just a prettier spreadsheet

Most "AI CRM" products bolt a chatbot onto a contacts table and call it intelligence. That's a UI change, not an architecture.

FollowUp AI is built on one hard truth: **sales context is inherently messy, and most tools treat that mess as a problem to be ignored rather than the actual product surface.**

Instead of stopping at storage, the system:
1. **Extracts** structured state from unstructured conversation data
2. **Reasons** over that state to drive prioritization and drafting
3. **Acts** — surfacing the next move instead of waiting for you to dig for it

The result feels less like a database you maintain, and more like an operating layer that maintains itself around you.

![Promise extraction and follow-up recommendation](https://raw.githubusercontent.com/dharsan432006-ops/FollowUp-AI/3106124d6be355786b5566659b2024876c6b3850/Screenshot%202026-07-05%20203621.png)

---

## Tech stack

| Layer | Stack | Why it matters |
|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | Fast iteration — the UI can move as quickly as the workflow itself |
| State & data fetching | TanStack Query, Zustand | Clean client-side state without prop-drilling the app into a pile |
| Backend | Express, Node.js | Lightweight API layer for lead ops, analytics, and ingestion flows |
| Intelligence | Lemma agents, workflows, and functions | AI as a reasoning layer — not a chat widget bolted onto a form |
| Data model | Lemma datastores, structured CRM records | Built around real relationships between leads, promises, tasks, and activity — not flat rows |

![Analytics and pipeline health view](https://raw.githubusercontent.com/dharsan432006-ops/FollowUp-AI/3106124d6be355786b5566659b2024876c6b3850/Screenshot%202026-07-05%20203638.png)

---

## Project shape

```
├── apps/web        # Frontend application
├── backend         # API for leads, tasks, analytics, ingestion
├── lemma/          # Pod bundle — agents, functions, workflows, schedules
└── seed/           # Seed data and demo flows for instant context
```

---

## Run locally

**Frontend**
```bash
cd apps/web
npm install
npm run dev
```

**Backend**
```bash
cd backend
npm install
npm run dev
```

![Reply drafting in action](https://raw.githubusercontent.com/dharsan432006-ops/FollowUp-AI/3106124d6be355786b5566659b2024876c6b3850/Screenshot%202026-07-05%20203652%20-%20Copy.png)

---

## Roadmap

- [ ] Stronger end-to-end demo flow — ingest → structured state → follow-up recommendation
- [ ] Replace mock AI behavior with real provider-backed intelligence
- [ ] Sharper promise extraction and lead scoring with more context-aware heuristics
- [ ] Team collaboration, notification workflows, export/import polish
- [ ] Shift from demo-first to durable, daily-driver workflows for founders and small teams

---

## Why I built this

I've run a sales pipeline by hand and lost a deal to plain forgetfulness — not to a bad pitch, not to price, just to a promise that got buried under the next conversation. Storing contacts was never the hard part. Remembering the thread, the promise, and the next move before the momentum disappears — that's the actual job a CRM should be doing and almost never does.

If you're a technical reviewer, founder, or recruiter reading this: the short version is that FollowUp AI is an attempt to make follow-up feel less like memory work, and more like a system that thinks alongside you.
