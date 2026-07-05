# FollowUp AI

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
[![Lemma SDK](https://img.shields.io/badge/Architecture-Lemma%20SDK-8b5cf6)](https://lemma.dev/)

> The CRM that remembers what you promised, so deals do not die because someone forgot to follow up.

Most CRMs are digital filing cabinets. FollowUp AI is the part that actually thinks. It turns messy sales conversations into clear next steps, surfaces who needs attention today, and drafts the reply before your attention drifts.

Think of it like a memory layer for a sales pipeline. A founder juggling 30 to 60 active conversations is not short on information; they are short on recall. This system reads the thread, extracts what was promised, notices when a lead has gone quiet, and tells you exactly what to do next.

Built for founders, freelancers, and small sales teams, FollowUp AI helps you capture leads, log conversations, track commitments, and prioritize follow-ups without turning every deal into admin work.

## What makes it different

This is not another CRM that stores contacts and waits for you to update a status dropdown. The product is built around a simpler and more useful loop:

1. Ingest messy context from WhatsApp threads, notes, and meeting transcripts.
2. Extract structured state: promises, sentiment, stage signals, and follow-up urgency.
3. Surface the next best action before the lead goes cold.

That loop is the point. The value is not in having another dashboard; it is in reducing the cost of remembering.

## Core experience

- Conversation ingestion — paste a thread or notes and skip the manual retyping that makes CRM hygiene collapse.
- Promise extraction — turn “I will send pricing Friday” into a trackable promise, so your own commitments stop disappearing.
- Today’s follow-ups — rank the people who need attention today with specific reasons, not a blank list to scan.
- Reply drafting — generate a follow-up that sounds like you, not a generic chatbot.
- Ghosted-lead detection — identify leads who have gone silent relative to their pattern before they politely vanish.
- Lead scoring and pipeline views — see which deals are truly hot, warm, or cold without updating a dozen fields manually.
- Analytics and summaries — get a fast pulse on conversion, source quality, and deal health without digging through raw data.

## Why this is not just a prettier spreadsheet

The architecture is designed around one hard truth: sales context is messy, and most tools treat that mess as a problem to be ignored. FollowUp AI treats it as the product surface.

Instead of stopping at storage, the system extracts structured state from unstructured conversation data and uses that state to drive prioritization, automation, and drafting. The result is a product that feels less like a database and more like an operating layer for a small sales business.

## Tech stack

| Layer | Stack | Why it matters |
|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | Fast iteration and a UI that can move as quickly as the workflow itself |
| State and data fetching | TanStack Query, Zustand | Clean client-side state without turning the app into a pile of prop drilling |
| Backend | Express, Node.js | A lightweight API layer for lead operations, analytics, and app workflows |
| Intelligence | Lemma agents, workflows, and functions | AI is used as a reasoning layer, not just as a chat widget attached to a form |
| Data model | Lemma datastores and structured CRM records | The product is built around real relationships between leads, promises, tasks, and activity |

## Project shape

- Frontend app in the web workspace
- Backend API for lead, task, analytics, and ingestion flows
- Lemma pod bundle for agents, functions, workflows, and schedules
- Seed data and demo flows to make the experience immediately understandable

## Roadmap

- Ship a stronger end-to-end demo flow from ingest to follow-up recommendation
- Replace mock AI behavior with real provider-backed intelligence
- Improve promise extraction and lead scoring with more context-aware heuristics
- Add richer team collaboration, notification workflows, and export/import polish
- Move from demo-first to durable product workflows for founders and small teams

## Run locally

```bash
cd apps/web
npm install
npm run dev
```

```bash
cd backend
npm install
npm run dev
```

## Why I built this

I built this because I know what it feels like to run a sales pipeline manually and lose a deal to forgetfulness. The real pain is not storing contacts; it is remembering the thread, the promise, and the next move before the momentum disappears.

If you are a technical reviewer, founder, or recruiter reading this repo, the short version is simple: this project is an attempt to make follow-up feel less like memory work and more like a system that helps you think clearly.
