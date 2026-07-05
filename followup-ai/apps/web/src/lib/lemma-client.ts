import type { Lead, Activity, LeadPromise, Conversation, FollowUp, Task, DashboardStats, RegretItem, DealInsight, PitchResult, WeeklyDigest, GhostDetectionResult, SentimentTimelineResult, CompetitorDetectionResult, ContactPredictorResult, ObjectionMatch, ReferralGraph, DuplicateGroup, BulkFollowUpItem, AutomationRule, VoiceNote, ShareableLink, ShareablePageData, WeeklyDigestResult, DailyBriefingResult, MapsEnrichmentResult, GhostRiskResult, PaymentTrackerResult, ColdStartResult, PriceSensitivityResult, WinLossBreakdown, CrossChannelMatch, ChannelSwitchResult, VoiceFingerprintResult, RelationshipStageResult, ClientHealthResult, AnomalyFlag, CadenceRecommendation, SeasonalAwareness, MessageQualityResult, DuplicateCheckResult, PortfolioSuggestion } from './types'
import { mockLeads, mockActivities, mockPromises, mockConversations, mockFollowUps, mockTasks, mockRegretItems, mockInsights, mockDigest } from './mock-data'

const API_BASE = 'http://localhost:3001/api'

let useMockFallback = false

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  if (useMockFallback) {
    return getMockData<T>(path, options)
  }
  try {
    const resp = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    if (!resp.ok) {
      const err = await resp.text()
      throw new Error(`API ${resp.status}: ${err}`)
    }
    return resp.json()
  } catch (err) {
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      useMockFallback = true
      return getMockData<T>(path, options)
    }
    throw err
  }
}

function mockVariant(seed: string, variants: readonly string[]): string {
  const idx = seed.split('').reduce((s, c) => s + c.charCodeAt(0), 0) % variants.length
  return variants[idx]
}

function frontendToBackend(lead: typeof mockLeads[0]) {
  return {
    id: lead.id,
    name: lead.name,
    business_name: lead.business,
    email: lead.email,
    phone: lead.phone,
    status: lead.stage,
    priority_score: lead.priority_score || 0,
    tags: JSON.stringify(lead.tags),
    source: lead.source,
    last_contact_date: lead.lastContact,
    created_at: lead.createdAt,
    channel: lead.channel,
    conversation_history: JSON.stringify(lead.conversation_history),
    promised_action: lead.promised_action,
    promised_deadline: lead.promised_deadline,
    google_maps_data: JSON.stringify(lead.google_maps_data),
    score_reasons: JSON.stringify(lead.score_reasons),
    conversion_probability: lead.conversion_probability,
    ghost_score: lead.ghost_score,
    best_contact_day: lead.best_contact_day,
    best_contact_hour: lead.best_contact_hour,
    referral_source: lead.referral_source,
    enrichment_signals: JSON.stringify(lead.enrichment_signals),
    deal_value: lead.deal_value,
    ai_summary: lead.aiSummary,
  }
}

function getMockData<T>(path: string, options?: RequestInit): T {
  const method = options?.method || 'GET'

  if (path === '/leads' && method === 'GET') {
    return mockLeads.map(frontendToBackend) as unknown as T
  }

  const leadMatch = path.match(/^\/leads\/([^/]+)$/)
  if (leadMatch && method === 'GET') {
    const lead = mockLeads.find(l => l.id === leadMatch[1])
    return (lead ? frontendToBackend(lead) : null) as unknown as T
  }

  if (leadMatch && method === 'PATCH') {
    const body = options?.body ? JSON.parse(options.body as string) : {}
    const idx = mockLeads.findIndex(l => l.id === leadMatch[1])
    if (idx !== -1) {
      const updated = { ...mockLeads[idx] }
      if (body.status) updated.stage = body.status
      return frontendToBackend(updated) as unknown as T
    }
    return undefined as unknown as T
  }

  if (path === '/leads' && method === 'POST') {
    const body = options?.body ? JSON.parse(options.body as string) : {}
    const newLead = {
      id: `l_${Date.now()}`,
      name: body.name || '',
      business_name: body.business_name || '',
      email: body.email || '',
      phone: body.phone || '',
      status: body.status || 'new',
      priority_score: 35,
      tags: JSON.stringify(body.tags || []),
      source: body.source || 'manual',
      last_contact_date: new Date().toISOString(),
      created_at: new Date().toISOString(),
      channel: body.channel || 'email',
      conversation_history: '[]',
      score_reasons: '[]',
    }
    return newLead as unknown as T
  }

  const activitiesMatch = path.match(/^\/leads\/([^/]+)\/activities$/)
  if (activitiesMatch && method === 'GET') {
    return mockActivities.filter(a => a.leadId === activitiesMatch[1]) as unknown as T
  }

  if (activitiesMatch && method === 'POST') {
    return { id: `a_${Date.now()}` } as unknown as T
  }

  if (path.startsWith('/tasks') && method === 'GET') {
    const url = new URL(path, 'http://x')
    const leadId = url.searchParams.get('lead_id')
    if (leadId) return mockTasks.filter(t => t.leadId === leadId) as unknown as T
    return [...mockTasks] as unknown as T
  }

  if (path === '/tasks' && method === 'POST') {
    return { id: `t_${Date.now()}`, ...JSON.parse(options?.body as string || '{}') } as unknown as T
  }

  const taskMatch = path.match(/^\/tasks\/([^/]+)$/)
  if (taskMatch && method === 'PATCH') {
    return undefined as unknown as T
  }

  if (path.startsWith('/followups') && method === 'GET') {
    return [...mockFollowUps] as unknown as T
  }

  if (path === '/followups' && method === 'POST') {
    return { id: `f_${Date.now()}`, ...JSON.parse(options?.body as string || '{}') } as unknown as T
  }

  const followupMatch = path.match(/^\/followups\/([^/]+)$/)
  if (followupMatch && method === 'PATCH') {
    return undefined as unknown as T
  }

  if (path === '/leads/queue/priority') {
    return [...mockLeads].sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0)).map(frontendToBackend) as unknown as T
  }

  if (path === '/leads/queue/at-risk') {
    return mockRegretItems.map(item => ({
      lead: frontendToBackend(item.lead),
      reasons: item.reasons,
      risk_level: item.risk_level,
    })) as unknown as T
  }

  if (path === '/analytics/insights') {
    return [...mockInsights] as unknown as T
  }

  if (path === '/analytics/digest') {
    return { ...mockDigest } as unknown as T
  }

  if (path === '/analytics/founder/weekly-digest') {
    return {
      weekStart: '2026-06-29',
      followupsCompleted: 8,
      repliesReceived: 6,
      newLeads: 4,
      conversionRate: 35,
      wonDeals: 2,
      lostDeals: 1,
      activeLeads: 12,
      revenueAtRisk: 45000,
      revenueByStage: [],
      revenueByPriority: [],
    } as unknown as T
  }

  if (path === '/analytics/founder/daily-briefing') {
    return {
      date: new Date().toISOString().split('T')[0],
      summary: 'You have 4 follow-ups scheduled today. Carlos Mendez has a demo at 3:30 PM.',
      todayFollowUps: mockFollowUps.filter(f => f.dueDate?.startsWith(new Date().toISOString().split('T')[0])),
      needsAttention: [],
      likelyToConvert: [],
      likelyToGoCold: [],
      priorityLeads: [],
    } as unknown as T
  }

  const ghostMatch = path.match(/^\/leads\/([^/]+)\/ghost-score$/)
  if (ghostMatch) {
    const lid = ghostMatch[1]
    const variant = mockVariant(lid, ['low', 'medium', 'high'])
    const scores: Record<string, { prob: number; conf: number; score: number; factors: { factor: string; impact: string; detail: string }[] }> = {
      low: { prob: 0.18, conf: 0.92, score: 18, factors: [{ factor: 'Responded recently', impact: 'low', detail: 'Lead replied within the last 3 days' }] },
      medium: { prob: 0.55, conf: 0.78, score: 55, factors: [{ factor: 'No response in 5 days', impact: 'medium', detail: 'Lead has not responded to last message' }, { factor: 'Opening emails', impact: 'low', detail: 'Still opening emails but not replying' }] },
      high: { prob: 0.85, conf: 0.91, score: 85, factors: [{ factor: 'No response in 14+ days', impact: 'high', detail: 'Lead has not responded to last 3 messages' }, { factor: 'Email bounce', impact: 'high', detail: 'Last 2 emails bounced' }, { factor: 'Phone disconnected', impact: 'high', detail: 'Phone number is no longer in service' }] },
    }
    const v = scores[variant] || scores.low
    return { probability: v.prob, confidence: v.conf, factors: v.factors, ghost_score: v.score } as unknown as T
  }

  const sentimentMatch = path.match(/^\/leads\/([^/]+)\/sentiment$/)
  if (sentimentMatch) {
    const lid = sentimentMatch[1]
    const variant = mockVariant(lid, ['positive', 'mixed', 'declining']) as 'positive' | 'mixed' | 'declining'
    const datasets: Record<string, any> = {
      positive: {
        timeline: [
          { activity_id: 's1', message: 'Love the product, very intuitive!', timestamp: '2026-06-28T10:00:00Z', score: 0.85, matches: { positive: ['love', 'intuitive'], negative: [] } },
          { activity_id: 's2', message: 'The team is excited to use this', timestamp: '2026-06-26T14:00:00Z', score: 0.7, matches: { positive: ['excited'], negative: [] } },
          { activity_id: 's3', message: 'Can we get started this week?', timestamp: '2026-06-24T09:00:00Z', score: 0.9, matches: { positive: ['get started'], negative: [] } },
        ],
        trend: 0.65, average: 0.82, momentum: 0.2,
        biggestPositive: { activity_id: 's1', message: 'Love the product, very intuitive!', timestamp: '2026-06-28T10:00:00Z', score: 0.85, matches: { positive: ['love'], negative: [] } },
        biggestDrop: null,
      },
      mixed: {
        timeline: [
          { activity_id: 's1', message: 'This looks promising but I have concerns', timestamp: '2026-06-28T10:00:00Z', score: 0.3, matches: { positive: ['promising'], negative: ['concerns'] } },
          { activity_id: 's2', message: 'Can you match the competitor pricing?', timestamp: '2026-06-25T14:00:00Z', score: -0.2, matches: { positive: [], negative: ['pricing'] } },
          { activity_id: 's3', message: 'The demo was actually quite good', timestamp: '2026-06-22T09:00:00Z', score: 0.6, matches: { positive: ['good'], negative: [] } },
          { activity_id: 's4', message: 'Still comparing options with my team', timestamp: '2026-06-20T11:00:00Z', score: 0.0, matches: { positive: [], negative: [] } },
        ],
        trend: -0.1, average: 0.18, momentum: -0.05,
        biggestPositive: { activity_id: 's3', message: 'The demo was actually quite good', timestamp: '2026-06-22T09:00:00Z', score: 0.6, matches: { positive: ['good'], negative: [] } },
        biggestDrop: { from: { activity_id: 's3' } as any, to: { activity_id: 's2' } as any, drop: 0.8 },
      },
      declining: {
        timeline: [
          { activity_id: 's1', message: 'Not sure this is a good fit anymore', timestamp: '2026-06-27T10:00:00Z', score: -0.4, matches: { positive: [], negative: ['not sure'] } },
          { activity_id: 's2', message: 'We are going in a different direction', timestamp: '2026-06-24T14:00:00Z', score: -0.6, matches: { positive: [], negative: ['different direction'] } },
          { activity_id: 's3', message: 'Initial interest but budget is tight', timestamp: '2026-06-20T09:00:00Z', score: -0.1, matches: { positive: ['interest'], negative: ['budget'] } },
        ],
        trend: -0.5, average: -0.37, momentum: -0.3,
        biggestPositive: null,
        biggestDrop: { from: { activity_id: 's3' } as any, to: { activity_id: 's2' } as any, drop: 0.5 },
      },
    }
    return datasets[variant] as unknown as T
  }

  const competitorMatch = path.match(/^\/leads\/([^/]+)\/competitor-detection$/)
  if (competitorMatch) {
    const lid = competitorMatch[1]
    const variant = mockVariant(lid, ['salesforce', 'hubspot', 'none', 'multiple'])
    const comps: Record<string, any> = {
      salesforce: {
        mentions: [{ type: 'competitor', keyword: 'Salesforce', message: 'We are already using Salesforce', sender: 'lead', timestamp: '2026-06-25T10:00:00Z' }],
        insight: 'Lead is using Salesforce and may be evaluating alternatives. Highlight ease of migration and AI features.',
        recommendedStrategy: 'Position as a lightweight, AI-powered alternative to Salesforce with faster setup.',
        competitorCount: 1,
      },
      hubspot: {
        mentions: [{ type: 'alternative', keyword: 'HubSpot', message: 'HubSpot seems more affordable for our size', sender: 'lead', timestamp: '2026-06-24T15:00:00Z' }],
        insight: 'Lead is comparing pricing with HubSpot. Emphasize better ROI and AI automation value.',
        recommendedStrategy: 'Show ROI calculator and AI automation benefits that justify the price difference.',
        competitorCount: 1,
      },
      none: {
        mentions: [],
        insight: null,
        recommendedStrategy: 'No competitors detected. Lead may not be actively evaluating alternatives.',
        competitorCount: 0,
      },
      multiple: {
        mentions: [
          { type: 'competitor', keyword: 'Salesforce', message: 'We looked at Salesforce and HubSpot', sender: 'lead', timestamp: '2026-06-25T10:00:00Z' },
          { type: 'alternative', keyword: 'HubSpot', message: 'HubSpot has a free tier we considered', sender: 'lead', timestamp: '2026-06-24T15:00:00Z' },
          { type: 'competitor', keyword: 'Pipedrive', message: 'Also checking out Pipedrive for simplicity', sender: 'lead', timestamp: '2026-06-23T09:00:00Z' },
        ],
        insight: 'Lead is actively evaluating multiple CRM options. Need to differentiate quickly.',
        recommendedStrategy: 'Offer a free trial with personalized onboarding to stand out from the competition.',
        competitorCount: 3,
      },
    }
    return comps[variant] as unknown as T
  }

  const contactPredictorMatch = path.match(/^\/leads\/([^/]+)\/contact-predictor$/)
  if (contactPredictorMatch) {
    const lid = contactPredictorMatch[1]
    const variant = mockVariant(lid, ['tue_morning', 'wed_afternoon', 'thu_evening', 'mon_midday'])
    const preds: Record<string, any> = {
      tue_morning: {
        bestDay: 'Tuesday', bestHour: 10, confidence: 0.82,
        dayDistribution: [{ day: 'Monday', score: 55 }, { day: 'Tuesday', score: 88 }, { day: 'Wednesday', score: 72 }, { day: 'Thursday', score: 60 }, { day: 'Friday', score: 45 }, { day: 'Saturday', score: 15 }, { day: 'Sunday', score: 8 }],
        hourDistribution: [{ hour: 8, score: 25 }, { hour: 9, score: 60 }, { hour: 10, score: 92 }, { hour: 11, score: 78 }, { hour: 12, score: 35 }, { hour: 13, score: 30 }, { hour: 14, score: 55 }, { hour: 15, score: 50 }, { hour: 16, score: 40 }, { hour: 17, score: 20 }],
        averageResponseLatencyHours: 3.8, dataPoints: 15,
      },
      wed_afternoon: {
        bestDay: 'Wednesday', bestHour: 14, confidence: 0.75,
        dayDistribution: [{ day: 'Monday', score: 40 }, { day: 'Tuesday', score: 65 }, { day: 'Wednesday', score: 85 }, { day: 'Thursday', score: 70 }, { day: 'Friday', score: 50 }, { day: 'Saturday', score: 20 }, { day: 'Sunday', score: 5 }],
        hourDistribution: [{ hour: 8, score: 20 }, { hour: 9, score: 40 }, { hour: 10, score: 55 }, { hour: 11, score: 60 }, { hour: 12, score: 45 }, { hour: 13, score: 50 }, { hour: 14, score: 88 }, { hour: 15, score: 75 }, { hour: 16, score: 65 }, { hour: 17, score: 35 }],
        averageResponseLatencyHours: 5.2, dataPoints: 10,
      },
      thu_evening: {
        bestDay: 'Thursday', bestHour: 17, confidence: 0.68,
        dayDistribution: [{ day: 'Monday', score: 35 }, { day: 'Tuesday', score: 50 }, { day: 'Wednesday', score: 60 }, { day: 'Thursday', score: 82 }, { day: 'Friday', score: 55 }, { day: 'Saturday', score: 25 }, { day: 'Sunday', score: 10 }],
        hourDistribution: [{ hour: 8, score: 15 }, { hour: 9, score: 30 }, { hour: 10, score: 45 }, { hour: 11, score: 50 }, { hour: 12, score: 55 }, { hour: 13, score: 40 }, { hour: 14, score: 60 }, { hour: 15, score: 70 }, { hour: 16, score: 78 }, { hour: 17, score: 85 }],
        averageResponseLatencyHours: 6.5, dataPoints: 8,
      },
      mon_midday: {
        bestDay: 'Monday', bestHour: 12, confidence: 0.71,
        dayDistribution: [{ day: 'Monday', score: 86 }, { day: 'Tuesday', score: 70 }, { day: 'Wednesday', score: 65 }, { day: 'Thursday', score: 50 }, { day: 'Friday', score: 45 }, { day: 'Saturday', score: 10 }, { day: 'Sunday', score: 5 }],
        hourDistribution: [{ hour: 8, score: 35 }, { hour: 9, score: 55 }, { hour: 10, score: 70 }, { hour: 11, score: 78 }, { hour: 12, score: 90 }, { hour: 13, score: 75 }, { hour: 14, score: 60 }, { hour: 15, score: 45 }, { hour: 16, score: 30 }, { hour: 17, score: 20 }],
        averageResponseLatencyHours: 2.5, dataPoints: 20,
      },
    }
    return preds[variant] as unknown as T
  }

  const pitchMatch = path.match(/^\/leads\/([^/]+)\/pitch$/)
  if (pitchMatch && method === 'POST') {
    const lid = pitchMatch[1]
    const variant = mockVariant(lid, ['email_checkin', 'whatsapp_friendly', 'call_summary', 'email_case'])
    const pitches: Record<string, any> = {
      email_checkin: {
        action_type: 'follow_up', tone: 'friendly', channel: 'email',
        justification: 'Lead showed interest but has gone quiet. A friendly check-in with relevant value prop will re-engage.',
        draft: 'Hi {name},\n\nI wanted to check in and see if you had any questions about FollowUp AI.\n\nWe have some new features that might be relevant for {business}.\n\nWould you be available for a quick call this week?\n\nBest,\nAlex',
      },
      whatsapp_friendly: {
        action_type: 'follow_up', tone: 'casual', channel: 'whatsapp',
        justification: 'Lead prefers WhatsApp communication. A quick casual nudge works best.',
        draft: 'Hey {name}! 👋 Just checking in - how is everything going with {business}? Let me know if you have any questions about the platform!',
      },
      call_summary: {
        action_type: 'call', tone: 'professional', channel: 'call',
        justification: 'After the positive demo, a call to address final concerns would help close the deal.',
        draft: 'Call script:\n1. Ask how their research is going\n2. Address any concerns from last conversation\n3. Offer a extended trial period\n4. Propose next steps',
      },
      email_case: {
        action_type: 'nurture', tone: 'educational', channel: 'email',
        justification: 'Lead is in early stage. Sending relevant case study will build credibility.',
        draft: 'Hi {name},\n\nI thought you might find this case study interesting - [Similar Business] achieved 40% higher follow-up conversion using FollowUp AI.\n\nKey results:\n- 40% increase in lead response rate\n- 60% reduction in missed follow-ups\n- 3x faster deal closure\n\nWould you be open to a quick demo?\n\nBest,\nAlex',
      },
    }
    return pitches[variant] as unknown as T
  }

  if (path === '/referrals/graph') {
    return {
      nodes: [
        { id: 'l2', name: 'Marcus Johnson', business: 'Johnson & Co Realty', status: 'negotiating', chainPosition: 0 },
        { id: 'l6', name: 'Tom Baker', business: 'Baker & Sons Construction', status: 'negotiating', chainPosition: 1 },
        { id: 'l11', name: 'Mei Wong', business: 'Wong Financial Planning', status: 'won', chainPosition: 0 },
      ],
      edges: [
        { source: 'l11', target: 'l2', label: 'referred' },
        { source: 'l11', target: 'l6', label: 'referred' },
      ],
      insights: [
        { type: 'top_referrer', title: 'Top Referrer', value: 'Mei Wong (2 referrals)' },
      ],
    } as unknown as T
  }

  if (path === '/automation/rules' && method === 'GET') {
    return [
      { id: 'ar1', name: 'Auto-lost after 30 days', trigger_type: 'timeout', config: { days: 30 }, is_active: true },
      { id: 'ar2', name: 'WhatsApp welcome message', trigger_type: 'new_lead', config: { channel: 'whatsapp' }, is_active: true },
    ] as unknown as T
  }

  if (path === '/leads/duplicates' && method === 'POST') {
    return [] as unknown as T
  }

  if (path === '/automation/bulk-followup' && method === 'POST') {
    return {
      leads: mockLeads.filter(l => l.stage !== 'won' && l.stage !== 'lost').slice(0, 5).map(l => ({
        leadId: l.id,
        leadName: l.name,
        lastContactDays: Math.floor((Date.now() - new Date(l.lastContact).getTime()) / 86400000),
        draftMessage: `Hi ${l.name}, just checking in...`,
      })),
    } as unknown as T
  }

  if (path === '/automation/check-auto-lost' && method === 'POST') {
    return { moved: [], warnings: [] } as unknown as T
  }

  const sendMatch = path.match(/^\/leads\/([^/]+)\/send$/)
  if (sendMatch && method === 'POST') {
    const lead = mockLeads.find(l => l.id === sendMatch[1]) || mockLeads[0]
    return { success: true, lead: frontendToBackend(lead) } as unknown as T
  }

  const objectionsMatch = path.match(/^\/objections\/([^/]+)\/detect$/)
  if (objectionsMatch && method === 'POST') {
    const lid = objectionsMatch[1]
    const variant = mockVariant(lid, ['pricing', 'timing', 'trust', 'none'])
    const objs: Record<string, any> = {
      pricing: {
        similarMatches: [
          { objection: { category: 'pricing', keyword: 'expensive', text: 'This seems expensive for our team size' }, similarResponses: [{ id: 'or1', lead_id: 'l7', lead_name: 'Lily Nakamura', business_name: 'Nakamura Ventures', objection_category: 'pricing', objection_text: 'Too expensive for our budget', successful_response: 'We offer a startup discount for the first 6 months.', business_context: 'Early-stage VC firm', outcome: 'lost' }] },
        ],
      },
      timing: {
        similarMatches: [
          { objection: { category: 'timing', keyword: 'not now', text: 'Not the right time for us' }, similarResponses: [{ id: 'or2', lead_id: 'l14', lead_name: 'Kevin Hartfield', business_name: 'Hartfield E-Commerce', objection_category: 'timing', objection_text: 'We are focused on Q3 planning right now', successful_response: 'Understood! Would it be okay to circle back in 60 days?', business_context: 'Early-stage e-commerce', outcome: 'pending' }] },
        ],
      },
      trust: {
        similarMatches: [
          { objection: { category: 'trust', keyword: 'data security', text: 'We are concerned about data security' }, similarResponses: [{ id: 'or3', lead_id: 'l4', lead_name: 'David Park', business_name: 'Park Medical Group', objection_category: 'trust', objection_text: 'Need to ensure HIPAA compliance before proceeding', successful_response: 'We are HIPAA compliant with SOC2 Type II certification. Let me share our security whitepaper.', business_context: 'Healthcare provider', outcome: 'pending' }] },
        ],
      },
      none: { similarMatches: [] },
    }
    return objs[variant] as unknown as T
  }

  const enrichMatch = path.match(/^\/leads\/([^/]+)\/enrich$/)
  if (enrichMatch && method === 'POST') {
    const lid = enrichMatch[1]
    const variant = mockVariant(lid, ['high', 'medium', 'low'])
    const enrichments: Record<string, any> = {
      high: { mapsData: { rating: 4.5, review_count: 320, category: 'Business Services', address: '456 Innovation Drive' }, signals: [{ type: 'positive', score: 85, detail: 'Well-established business with strong reviews', impact: 'high' }], newSignals: [] },
      medium: { mapsData: { rating: 3.8, review_count: 45, category: 'Local Business', address: '789 Main Street' }, signals: [{ type: 'neutral', score: 50, detail: 'Moderate online presence', impact: 'medium' }], newSignals: [] },
      low: { mapsData: { rating: 2.5, review_count: 8, category: 'Startup', address: 'Unknown' }, signals: [{ type: 'negative', score: 20, detail: 'Limited online presence', impact: 'low' }], newSignals: [] },
    }
    return enrichments[variant] as unknown as T
  }

  if (path.startsWith('/voice-notes') && method === 'POST') {
    return { id: `vn_${Date.now()}` } as unknown as T
  }

  const voiceNotesMatch = path.match(/^\/voice-notes\/([^/]+)$/)
  if (voiceNotesMatch && method === 'GET') {
    return [] as unknown as T
  }

  if (path === '/share' && method === 'POST') {
    return { id: `s_${Date.now()}`, token: `tok_${Date.now()}`, url: '', expires_at: '' } as unknown as T
  }

  const shareMatch = path.match(/^\/share\/([^/]+)$/)
  if (shareMatch && method === 'GET') {
    const lead = mockLeads[0]
    return {
      lead: {
        name: lead.name,
        business_name: lead.business,
        status: lead.stage,
        ai_summary: lead.aiSummary,
        priority_score: lead.priority_score,
        conversion_probability: lead.conversion_probability,
        last_contact_date: lead.lastContact,
      },
      activities: mockActivities.filter(a => a.leadId === lead.id),
      promises: mockPromises.filter(p => p.leadId === lead.id),
    } as unknown as T
  }

  if (shareMatch && method === 'DELETE') {
    return undefined as unknown as T
  }

  if (path === '/ingest/whatsapp' && method === 'POST') {
    return { lead: frontendToBackend(mockLeads[0]), message_count: 12 } as unknown as T
  }

  if (path === '/ingest/csv' && method === 'POST') {
    return { count: 5 } as unknown as T
  }

  if (path === '/leads/merge' && method === 'POST') {
    return undefined as unknown as T
  }

  if (path === '/referrals' && method === 'POST') {
    return undefined as unknown as T
  }

  if (path === '/automation/rules' && method === 'POST') {
    return undefined as unknown as T
  }

  if (path === '/automation/undo-auto-lost' && method === 'POST') {
    return undefined as unknown as T
  }

  const sentMessagesMatch = path.match(/^\/leads\/([^/]+)\/sent-messages$/)
  if (sentMessagesMatch && method === 'GET') {
    return [] as unknown as T
  }

  if (path === '/risk/ghost-language' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const lid = body.lead_id
    const variant = mockVariant(lid || '', ['high', 'medium', 'low'])
    return {
      high: { risk_score: 85, non_committal_phrases: [{ phrase: "let me think", count: 3, context: "When asked about next steps" }, { phrase: "I'll get back to you", count: 2, context: "After pricing discussion" }, { phrase: "not sure yet", count: 1, context: "When asked about timeline" }], ghosting_likelihood: 'high', historical_similar: [{ outcome: 'ghosted', count: 4 }, { outcome: 'converted', count: 1 }], recommendation: 'Send a time-sensitive offer or a direct calendar link to re-engage.' },
      medium: { risk_score: 45, non_committal_phrases: [{ phrase: "maybe later", count: 1, context: "When asked about demo" }], ghosting_likelihood: 'medium', historical_similar: [{ outcome: 'ghosted', count: 2 }, { outcome: 'converted', count: 3 }], recommendation: 'Follow up with a specific value proposition to keep momentum.' },
      low: { risk_score: 12, non_committal_phrases: [], ghosting_likelihood: 'low', historical_similar: [{ outcome: 'ghosted', count: 0 }, { outcome: 'converted', count: 6 }], recommendation: 'Lead is engaged. Continue regular cadence.' },
    }[variant] as unknown as T
  }

  if (path === '/risk/payment-tracker' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const lid = body.lead_id
    const variant = mockVariant(lid || '', ['pending', 'overdue', 'paid'])
    return {
      pending: { has_verbal_agreement: true, days_since_agreement: 3, status: 'pending', deposit_amount: 5000, signed_contract: false, recommendation: 'Send contract for e-signature today while interest is fresh.' },
      overdue: { has_verbal_agreement: true, days_since_agreement: 14, status: 'overdue', deposit_amount: 10000, signed_contract: false, recommendation: 'Follow up urgently — lead agreed verbally but has not paid after 14 days.' },
      paid: { has_verbal_agreement: true, days_since_agreement: 0, status: 'paid', deposit_amount: 5000, signed_contract: true, recommendation: 'Payment received. Onboard the client.' },
    }[variant] as unknown as T
  }

  if (path === '/risk/cold-start' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const lid = body.lead_id
    const lead = mockLeads.find(l => l.id === lid)
    const daysSince = lead ? Math.floor((Date.now() - new Date(lead.createdAt).getTime()) / 86400000) : 0
    return {
      is_cold_start: daysSince < 3,
      days_since_creation: daysSince,
      engagement_signals: lead?.conversation_history?.length ? ['has_initial_message', 'responded_once'] : ['no_signals'],
      scoring_model: daysSince < 3 ? 'cold_start' : 'warm',
      adjusted_priority: daysSince < 3 ? Math.min((lead?.priority_score || 50) + 15, 100) : (lead?.priority_score || 50),
    } as unknown as T
  }

  if (path === '/intelligence/price-sensitivity' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const lid = body.lead_id
    const variant = mockVariant(lid || '', ['sensitive', 'normal', 'premium'])
    return {
      sensitive: { is_price_sensitive: true, triggers: [{ phrase: "too expensive", count: 2, context: "After seeing enterprise pricing" }, { phrase: "competitor quote", count: 1, context: "Mentioned HubSpot pricing" }], competitor_mentions: ['HubSpot', 'Salesforce'], historical_responses: [{ objection: 'too expensive', response: 'We offer a startup discount for the first 6 months.', outcome: 'lost' }, { objection: 'competitor cheaper', response: 'Highlighted AI automation ROI vs manual work.', outcome: 'won' }], recommendation: 'Offer a payment plan or highlight ROI to justify the premium.' },
      normal: { is_price_sensitive: false, triggers: [], competitor_mentions: [], historical_responses: [], recommendation: 'No price sensitivity detected. Proceed with standard pricing.' },
      premium: { is_price_sensitive: false, triggers: [{ phrase: "premium quality", count: 1, context: "Lead asked about premium features" }], competitor_mentions: [], historical_responses: [], recommendation: 'Lead values quality over price. Pitch the premium plan.' },
    }[variant] as unknown as T
  }

  if (path === '/analytics/win-loss-breakdown') {
    return {
      total_lost: 2,
      total_won: 3,
      by_reason: [{ reason: 'price', count: 1, revenue: 12000, fill: '#DC2626' }, { reason: 'timing', count: 0, revenue: 0, fill: '#F59E0B' }, { reason: 'competitor', count: 1, revenue: 15000, fill: '#3B82F6' }, { reason: 'ghosted', count: 0, revenue: 0, fill: '#78716C' }, { reason: 'other', count: 0, revenue: 0, fill: '#A8A29E' }],
      by_source: [{ source: 'LinkedIn', won: 2, lost: 0 }, { source: 'Website', won: 1, lost: 0 }, { source: 'Referral', won: 0, lost: 1 }, { source: 'Cold Email', won: 0, lost: 1 }],
      recommendation: 'Price is the most common loss reason. Consider offering flexible payment terms for budget-sensitive leads.',
    } as unknown as T
  }

  if (path === '/unification/cross-channel-matches') {
    return [
      { id: 'cm1', primary_lead_id: 'l5', primary_name: 'Aisha Patel', matched_channels: [{ channel: 'email', value: 'aisha@pcg.co' }, { channel: 'whatsapp', value: '+1 (555) 567-8901' }, { channel: 'linkedin', value: 'Aisha Patel Consulting' }], confidence: 95, status: 'merged' },
      { id: 'cm2', primary_lead_id: 'l1', primary_name: 'Sarah Chen', matched_channels: [{ channel: 'email', value: 'sarah@brightpath.io' }, { channel: 'linkedin', value: 'Sarah Chen BrightPath' }], confidence: 88, status: 'merged' },
      { id: 'cm3', primary_lead_id: '', primary_name: 'Alex Kim', matched_channels: [{ channel: 'email', value: 'alex@kimbiz.com' }, { channel: 'whatsapp', value: '+1 (555) 999-8888' }], confidence: 72, status: 'suggested' },
    ] as unknown as T
  }

  if (path === '/unification/channel-switch' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const lid = body.lead_id
    const variant = mockVariant(lid || '', ['whatsapp', 'email', 'none'])
    return {
      whatsapp: { lead_id: lid, lead_name: mockLeads.find(l => l.id === lid)?.name || 'Unknown', primary_channel: 'WhatsApp', silent_days: 5, alternative_channels: ['email', 'call'], last_activity: [{ channel: 'WhatsApp', timestamp: '2026-06-30T10:00:00Z' }, { channel: 'Email', timestamp: '2026-06-28T14:00:00Z' }], recommendation: 'Lead went silent on WhatsApp but replied on email 2 days ago. Try reaching via email.' },
      email: { lead_id: lid, lead_name: mockLeads.find(l => l.id === lid)?.name || 'Unknown', primary_channel: 'Email', silent_days: 8, alternative_channels: ['whatsapp', 'call'], last_activity: [{ channel: 'Email', timestamp: '2026-06-27T09:00:00Z' }, { channel: 'WhatsApp', timestamp: '2026-06-20T16:00:00Z' }], recommendation: 'Lead opened emails but stopped replying. They are active on WhatsApp — switch channels.' },
      none: { lead_id: lid, lead_name: mockLeads.find(l => l.id === lid)?.name || 'Unknown', primary_channel: 'Unknown', silent_days: 0, alternative_channels: [], last_activity: [], recommendation: 'No channel switch pattern detected.' },
    }[variant] as unknown as T
  }

  if (path === '/personalization/voice-fingerprint' && method === 'GET') {
    return {
      traits: [{ trait: 'Sentence Length', value: 'Short (4-8 words)', score: 82 }, { trait: 'Formality', value: 'Casual / Friendly', score: 75 }, { trait: 'Emoji Usage', value: 'Frequent', score: 68 }, { trait: 'Question Asking', value: 'High', score: 80 }, { trait: 'Urgency', value: 'Moderate', score: 55 }],
      style_summary: 'You write in short, friendly sentences with frequent emoji usage. You tend to ask questions to engage leads. Your tone is casual but professional — like a helpful peer rather than a salesperson.',
      sample_count: 47,
      last_updated: '2026-06-29T12:00:00Z',
    } as unknown as T
  }

  const relationshipStageMatch = path.match(/^\/leads\/([^/]+)\/relationship-stage$/)
  if (relationshipStageMatch && method === 'GET') {
    const lid = relationshipStageMatch[1]
    const lead = mockLeads.find(l => l.id === lid)
    const stageMap: Record<string, any> = {
      new: { stage: 'cold_outreach', confidence: 92, signals: ['no_prior_interaction', 'first_message_sent'], recommended_tone: 'Friendly and informative. Introduce value prop clearly.' },
      contacted: { stage: 'exploring', confidence: 78, signals: ['lead_replied', 'asked_questions'], recommended_tone: 'Helpful and responsive. Answer questions thoroughly.' },
      interested: { stage: 'exploring', confidence: 85, signals: ['positive_sentiment', 'asked_about_pricing'], recommended_tone: 'Enthusiastic but not pushy. Highlight ROI and use cases.' },
      negotiating: { stage: 'negotiating', confidence: 90, signals: ['discussing_terms', 'contract_review'], recommended_tone: 'Professional and confident. Be direct about terms and next steps.' },
      won: { stage: 'repeat_client', confidence: 95, signals: ['deal_won', 'positive_feedback'], recommended_tone: 'Warm and appreciative. Focus on onboarding and long-term value.' },
      lost: { stage: 'cold_outreach', confidence: 60, signals: ['deal_lost'], recommended_tone: 'Polite and understanding. Leave door open for future.' },
    }
    return stageMap[lead?.stage || 'new'] as unknown as T
  }

  if (path === '/analytics/client-health') {
    return {
      score: 76,
      trend: 'improving',
      signals: [
        { name: 'Engagement', value: 82, status: 'positive' },
        { name: 'Satisfaction', value: 75, status: 'positive' },
        { name: 'Support Tickets', value: 30, status: 'neutral' },
        { name: 'Feature Usage', value: 68, status: 'positive' },
        { name: 'Payment Timeliness', value: 90, status: 'positive' },
      ],
      repeat_purchase_likelihood: 72,
      recommendation: 'Client is healthy and engaged. Consider reaching out for a success story or referral.',
    } as unknown as T
  }

  if (path === '/analytics/followup-cost') {
    return {
      total_revenue_at_risk: 45000,
      leads_untouched: 7,
      avg_deal_value: 6429,
      by_priority: [
        { priority: 'hot', count: 2, revenue: 18000, color: '#DC2626' },
        { priority: 'warm', count: 3, revenue: 19500, color: '#F59E0B' },
        { priority: 'cold', count: 2, revenue: 7500, color: '#78716C' },
      ],
    } as unknown as T
  }

  if (path === '/analytics/daily-challenge') {
    const top = [...mockLeads].sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0)).slice(0, 3)
    return {
      leads: top.map(l => ({ id: l.id, name: l.name, business: l.business, reason: l.score_reasons?.[0] || 'high priority' })),
      timer_seconds: 180,
      message: 'You have 3 minutes. Message these 3 leads right now.',
    } as unknown as T
  }

  if (path === '/win-loss/record' && method === 'POST') {
    return { success: true } as unknown as T
  }

  const anomalyMatch = path.match(/^\/leads\/([^/]+)\/anomaly$/)
  if (anomalyMatch && method === 'GET') {
    const lid = anomalyMatch[1]
    const variant = mockVariant(lid, ['none', 'contradiction'])
    return {
      none: { has_anomaly: false, type: null, description: null, signals: [] },
      contradiction: { has_anomaly: true, type: 'contradiction', description: 'Lead said "not interested" then immediately asked about pricing', signals: [{ statement1: 'Not interested at this time', statement2: 'Can you share your pricing?', timestamp1: '2026-06-28T10:00:00Z', timestamp2: '2026-06-28T10:05:00Z' }] },
    }[variant] as unknown as T
  }

  const cadenceMatch = path.match(/^\/leads\/([^/]+)\/cadence$/)
  if (cadenceMatch && method === 'GET') {
    const lid = cadenceMatch[1]
    const lead = mockLeads.find(l => l.id === lid)
    const category = lead?.tags?.find(t => ['fitness', 'healthcare', 'tech', 'real-estate', 'consulting', 'legal', 'ecommerce'].includes(t)) || 'general'
    const cadences: Record<string, any> = {
      fitness: { lead_type: 'Fitness / Gym', recommended_interval_days: 3, reasoning: 'Gym owners respond best to frequent, short check-ins. 3-day gaps keep you top-of-mind without being intrusive.', historical_best_interval: 3, channel_preference: 'WhatsApp' },
      healthcare: { lead_type: 'Healthcare / Clinic', recommended_interval_days: 7, reasoning: 'Healthcare professionals prefer weekly touchpoints. Longer intervals respect their busy schedules.', historical_best_interval: 7, channel_preference: 'Email' },
      tech: { lead_type: 'Tech / SaaS', recommended_interval_days: 5, reasoning: 'Tech buyers engage well with 5-day cadence — enough time to evaluate but not lose momentum.', historical_best_interval: 5, channel_preference: 'Email' },
      general: { lead_type: 'General Business', recommended_interval_days: 4, reasoning: 'A 4-day follow-up cadence balances persistence with respect for their time.', historical_best_interval: 4, channel_preference: 'WhatsApp' },
    }
    return cadences[category] || cadences.general as unknown as T
  }

  const seasonalMatch = path.match(/^\/leads\/([^/]+)\/seasonal$/)
  if (seasonalMatch && method === 'GET') {
    const lid = seasonalMatch[1]
    const variant = mockVariant(lid, ['holiday', 'weekend', 'none'])
    return {
      holiday: { stalled_since: '2026-06-26T00:00:00Z', reason: 'holiday', recommended_resurface_date: '2026-07-06T09:00:00Z', is_stalled: true },
      weekend: { stalled_since: '2026-07-03T18:00:00Z', reason: 'weekend', recommended_resurface_date: '2026-07-07T09:00:00Z', is_stalled: true },
      none: { stalled_since: null, reason: null, recommended_resurface_date: null, is_stalled: false },
    }[variant] as unknown as T
  }

  if (path === '/leads/message-quality' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const text: string = body.message || ''
    const length = text.length
    const tooLong = length > 500
    const words = text.split(/\s+/)
    const pushyWords = ['urgent', 'act now', 'limited time', 'hurry', 'last chance', 'immediately', 'must']
    const passiveWords = ['maybe', 'sorry to bother', 'if you have time', 'no rush', 'whenever', 'just checking']
    const pushyScore = pushyWords.filter(w => text.toLowerCase().includes(w)).length
    const passiveScore = passiveWords.filter(w => text.toLowerCase().includes(w)).length
    const tooPushy = pushyScore >= 2
    const tooPassive = passiveScore >= 2
    const lengthScore = Math.max(0, Math.min(100, length <= 300 ? 90 : length <= 500 ? 60 : 30))
    const toneScore = tooPushy ? 20 : tooPassive ? 30 : 80
    const score = Math.round((lengthScore + toneScore) / 2)
    const suggestions: string[] = []
    if (tooLong) suggestions.push('Shorten to under 300 characters for higher response rates')
    if (tooPushy) suggestions.push('Reduce urgency language — leads respond better to helpful tone')
    if (tooPassive) suggestions.push('Be more direct — confident messages get 2x more replies')
    if (words.length < 10) suggestions.push('Add a specific value proposition or question to increase engagement')
    return { score, too_long: tooLong, too_pushy: tooPushy, too_passive: tooPassive, length_score: lengthScore, tone_score: toneScore, suggestions } as unknown as T
  }

  if (path === '/leads/duplicate-message' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const text: string = body.message || ''
    const lid: string = body.lead_id || ''
    const variant = mockVariant(lid + text.slice(0, 20), ['duplicate', 'unique'])
    return {
      duplicate: { is_duplicate: true, similarity: 87, previous_message: text.slice(0, 60) + '...', previous_date: '2026-06-25T10:00:00Z' },
      unique: { is_duplicate: false, similarity: 12, previous_message: null, previous_date: null },
    }[variant] as unknown as T
  }

  if (path === '/portfolio/suggestions' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    const lid: string = body.lead_id || ''
    const lead = mockLeads.find(l => l.id === lid)
    const category = lead?.tags?.[0] || 'general'
    const portfolios: Record<string, any> = {
      fitness: { items: [{ id: 'p1', title: 'FitLife Gym — Member Re-engagement Campaign', category: 'Gym / Fitness', description: 'Automated follow-up flow that increased class bookings by 40%', url: '#portfolio/fitlife', match_reason: 'Gym/fitness lead' }], lead_category: 'fitness' },
      healthcare: { items: [{ id: 'p2', title: 'Green Valley Clinic — Appointment Reminder System', category: 'Healthcare', description: 'Reduced no-shows by 60% with automated reminders', url: '#portfolio/greenvalley', match_reason: 'Healthcare lead' }], lead_category: 'healthcare' },
      tech: { items: [{ id: 'p3', title: 'BrightPath Analytics — SaaS Onboarding Flow', category: 'SaaS / Tech', description: '5-email onboarding sequence with 85% completion rate', url: '#portfolio/brightpath', match_reason: 'Tech/SaaS lead' }], lead_category: 'tech' },
      general: { items: [{ id: 'p4', title: 'Johnson & Co Realty — Multi-channel Outreach', category: 'Real Estate', description: 'WhatsApp + email sequence that closed 3 deals in 2 weeks', url: '#portfolio/johnson', match_reason: 'Similar business type' }, { id: 'p5', title: 'Torres Design Studio — Client Follow-up Automation', category: 'Design', description: 'Automated 90-day nurture flow for design clients', url: '#portfolio/torres', match_reason: 'Small business lead' }], lead_category: 'general' },
    }
    return portfolios[category] || portfolios.general as unknown as T
  }

  if (path === '/demo/mode' && method === 'POST') {
    const body = JSON.parse(options?.body as string || '{}')
    return { active: body.active !== false, leads_loaded: body.active !== false ? 18 : 0 } as unknown as T
  }

  return {} as unknown as T
}

function mapLeadToFrontend(r: any): Lead {
  return {
    id: r.id,
    name: r.name,
    business: r.business_name || '',
    email: r.email || '',
    phone: r.phone || '',
    stage: r.status || 'new',
    score: r.priority_score >= 70 ? 'hot' : r.priority_score >= 35 ? 'warm' : 'cold',
    tags: typeof r.tags === 'string' ? JSON.parse(r.tags || '[]') : (r.tags || []),
    source: r.source || 'manual',
    lastContact: r.last_contact_date || r.created_at,
    createdAt: r.created_at,
    notes: '',
    aiSummary: r.ai_summary,
    channel: r.channel,
    conversation_history: typeof r.conversation_history === 'string' ? JSON.parse(r.conversation_history || '[]') : (r.conversation_history || []),
    promised_action: r.promised_action,
    promised_deadline: r.promised_deadline,
    google_maps_data: typeof r.google_maps_data === 'string' ? JSON.parse(r.google_maps_data || '{}') : (r.google_maps_data || {}),
    priority_score: r.priority_score || 0,
    score_reasons: typeof r.score_reasons === 'string' ? JSON.parse(r.score_reasons || '[]') : (r.score_reasons || []),
    conversion_probability: r.conversion_probability ?? null,
    ghost_score: r.ghost_score ?? null,
    best_contact_day: r.best_contact_day || null,
    best_contact_hour: r.best_contact_hour || null,
    referral_source: r.referral_source || null,
    enrichment_signals: typeof r.enrichment_signals === 'string' ? JSON.parse(r.enrichment_signals || '[]') : (r.enrichment_signals || []),
    deal_value: r.deal_value ?? null,
  }
}

function mapLeadToBackend(lead: Partial<Lead>): Record<string, any> {
  return {
    name: lead.name,
    business_name: lead.business,
    email: lead.email,
    phone: lead.phone,
    channel: lead.channel,
    status: lead.stage,
    source: lead.source,
    tags: lead.tags,
    last_contact_date: lead.lastContact,
    conversation_history: lead.conversation_history,
    promised_action: lead.promised_action,
    promised_deadline: lead.promised_deadline,
    google_maps_data: lead.google_maps_data,
  }
}

export const LemmaClient = {
  async getLeads(): Promise<Lead[]> {
    const rows: any[] = await apiFetch('/leads')
    return rows.map(mapLeadToFrontend)
  },

  async getLead(id: string): Promise<Lead | undefined> {
    const row: any = await apiFetch(`/leads/${id}`)
    if (!row) return undefined
    return mapLeadToFrontend(row)
  },

  async createLead(data: Partial<Lead>): Promise<Lead> {
    const row: any = await apiFetch('/leads', {
      method: 'POST',
      body: JSON.stringify(mapLeadToBackend(data)),
    })
    return mapLeadToFrontend(row)
  },

  async updateLead(id: string, data: Partial<Lead>): Promise<Lead | undefined> {
    const body: Record<string, any> = {}
    if (data.name !== undefined) body.name = data.name
    if (data.business !== undefined) body.business_name = data.business
    if (data.email !== undefined) body.email = data.email
    if (data.phone !== undefined) body.phone = data.phone
    if (data.stage !== undefined) body.status = data.stage
    if (data.channel !== undefined) body.channel = data.channel
    if (data.lastContact !== undefined) body.last_contact_date = data.lastContact
    if (data.conversation_history !== undefined) body.conversation_history = data.conversation_history
    if (data.promised_action !== undefined) body.promised_action = data.promised_action
    if (data.promised_deadline !== undefined) body.promised_deadline = data.promised_deadline
    if (data.tags !== undefined) body.tags = data.tags
    if (data.google_maps_data !== undefined) body.google_maps_data = data.google_maps_data
    const row: any = await apiFetch(`/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
    return mapLeadToFrontend(row)
  },

  async getActivities(leadId?: string): Promise<Activity[]> {
    if (!leadId) return []
    const rows: any[] = await apiFetch(`/leads/${leadId}/activities`)
    return rows.map((r: any) => ({
      id: r.id,
      leadId: r.leadId || r.lead_id,
      type: r.type,
      content: r.content,
      createdAt: r.created_at || r.createdAt,
      actor: r.actor,
    }))
  },

  async addActivity(data: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> {
    const r: any = await apiFetch(`/leads/${data.leadId}/activities`, {
      method: 'POST',
      body: JSON.stringify({ type: data.type, content: data.content, actor: data.actor }),
    })
    return { ...data, id: r.id, createdAt: new Date().toISOString() }
  },

  async getPromises(leadId?: string): Promise<LeadPromise[]> {
    if (!leadId) return []
    const mock = mockPromises.filter(p => p.leadId === leadId)
    if (mock.length > 0) return mock
    const rows: any[] = []
    if (leadId) {
      try {
        const act: any[] = await apiFetch(`/leads/${leadId}/activities`)
        const promiseActivities = act.filter((a: any) => a.type === 'promise' || a.content.toLowerCase().includes('promise'))
        for (const a of promiseActivities) {
          rows.push({
            id: a.id,
            lead_id: a.lead_id,
            content: a.content,
            due_date: null,
            status: 'pending',
            created_at: a.created_at,
          })
        }
      } catch { }
    }
    return rows.map((r: any) => ({
      id: r.id || `p_${Date.now()}`,
      leadId: r.lead_id || leadId || '',
      content: r.content || r.text || '',
      dueDate: r.due_date || new Date(Date.now() + 7 * 86400000).toISOString(),
      status: r.status || 'pending',
      createdAt: r.created_at || new Date().toISOString(),
    }))
  },

  async updatePromise(_id: string, _data: Partial<LeadPromise>): Promise<LeadPromise | undefined> {
    throw new Error('Not implemented')
  },

  async addPromise(data: Omit<LeadPromise, 'id' | 'createdAt'>): Promise<LeadPromise> {
    const activityId = `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    await apiFetch(`/leads/${data.leadId}/activities`, {
      method: 'POST',
      body: JSON.stringify({ type: 'promise', content: data.content, actor: 'You' }),
    }).catch(() => { })
    return { ...data, id: activityId, createdAt: new Date().toISOString() }
  },

  async getTasks(leadId?: string): Promise<Task[]> {
    const query = leadId ? `?lead_id=${leadId}` : ''
    const rows: any[] = await apiFetch(`/tasks${query}`)
    return rows.map((r: any) => ({
      id: r.id,
      leadId: r.lead_id || r.leadId,
      title: r.title,
      owner: r.owner,
      dueDate: r.due_date || r.dueDate,
      status: r.status,
      createdAt: r.created_at || r.createdAt,
    }))
  },

  async createTask(data: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    const r: any = await apiFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify({ lead_id: data.leadId, title: data.title, owner: data.owner, due_date: data.dueDate }),
    })
    return { ...data, id: r.id, createdAt: new Date().toISOString() }
  },

  async updateTask(id: string, data: Partial<Task>): Promise<Task | undefined> {
    await apiFetch(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: data.status, title: data.title, owner: data.owner, due_date: data.dueDate }),
    })
    return undefined
  },

  async getConversations(_leadId?: string): Promise<Conversation[]> {
    if (_leadId) return mockConversations.filter(c => c.leadId === _leadId)
    return mockConversations
  },

  async getFollowUps(): Promise<FollowUp[]> {
    const rows: any[] = await apiFetch('/followups')
    return rows.map((r: any) => ({
      id: r.id,
      leadId: r.lead_id || r.leadId,
      leadName: r.lead_name || r.leadName || '',
      reason: r.reason || '',
      priority: r.priority || 'medium',
      dueDate: r.due_date || r.dueDate,
      status: r.status,
    }))
  },

  async createFollowUp(data: Omit<FollowUp, 'id'>): Promise<FollowUp> {
    const r: any = await apiFetch('/followups', {
      method: 'POST',
      body: JSON.stringify({ lead_id: data.leadId, scheduled_for: data.dueDate, reason: data.reason }),
    })
    return { ...data, id: r.id }
  },

  async updateFollowUp(id: string, data: Partial<FollowUp>): Promise<FollowUp | undefined> {
    await apiFetch(`/followups/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: data.status === 'done' ? 'done' : 'pending' }),
    })
    return undefined
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const leads = await this.getLeads()
    const totalLeads = leads.length
    const hotLeads = leads.filter(l => l.score === 'hot' && l.stage !== 'won' && l.stage !== 'lost').length
    const todayStr = new Date().toISOString().split('T')[0]
    const followups = await this.getFollowUps()
    const followupsToday = followups.filter(f => f.dueDate && new Date(f.dueDate).toISOString().split('T')[0] === todayStr).length
    const lostThisMonth = leads.filter(l => {
      if (l.stage !== 'lost') return false
      const lostDate = new Date(l.lastContact)
      const now = new Date()
      return lostDate.getMonth() === now.getMonth() && lostDate.getFullYear() === now.getFullYear()
    }).length
    return { totalLeads, hotLeads, followupsToday, lostThisMonth, avgTimeToClose: 24, winRate: 42 }
  },

  async getGhostedLeads(): Promise<Lead[]> {
    const leads = await this.getLeads()
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    return leads.filter(l => l.stage !== 'won' && l.stage !== 'lost' && new Date(l.lastContact) < sevenDaysAgo)
  },

  async getWarmLeads(): Promise<Lead[]> {
    const leads = await this.getLeads()
    return leads.filter(l => l.score === 'warm' && l.stage !== 'won' && l.stage !== 'lost')
  },

  async getFollowUpsForDate(date: string): Promise<FollowUp[]> {
    const all = await this.getFollowUps()
    const target = new Date(date).toDateString()
    return all.filter(f => new Date(f.dueDate).toDateString() === target)
  },

  async getPriorityQueue(): Promise<Lead[]> {
    const rows: any[] = await apiFetch('/leads/queue/priority')
    return rows.map(mapLeadToFrontend)
  },

  async getAtRiskLeads(): Promise<RegretItem[]> {
    const items: any[] = await apiFetch('/leads/queue/at-risk')
    return items.map((item: any) => ({
      lead: mapLeadToFrontend(item.lead),
      reasons: item.reasons || [],
      risk_level: item.risk_level || 'low',
    }))
  },

  async getDealInsights(): Promise<DealInsight[]> {
    const insights: any[] = await apiFetch('/analytics/insights')
    return insights.map((i: any) => ({
      insight_type: i.insight_type,
      title: i.title,
      description: i.description,
      chart_data: i.chart_data || [],
      sample_size: i.sample_size || 0,
      supporting_lead_ids: i.supporting_lead_ids || [],
      supporting_lead_names: i.supporting_lead_names || [],
      correlation_strength: i.correlation_strength || 'none',
      correlation_detail: i.correlation_detail || '',
      tested_variable: i.tested_variable || '',
      actionability_score: i.actionability_score || 0,
      actionable_lead_ids: i.actionable_lead_ids || [],
      actionable_lead_names: i.actionable_lead_names || [],
      actionable_message: i.actionable_message || null,
    }))
  },

  async getWeeklyDigest(): Promise<WeeklyDigest> {
    const d: any = await apiFetch('/analytics/digest')
    return {
      week_start: d.week_start,
      total_priority: d.total_priority,
      followed_up: d.followed_up,
      total: d.total,
    }
  },

  async generatePitch(leadId: string): Promise<PitchResult> {
    return await apiFetch(`/leads/${leadId}/pitch`, { method: 'POST' })
  },

  async sendMessage(leadId: string, content: string): Promise<{ success: boolean; lead: Lead }> {
    const r: any = await apiFetch(`/leads/${leadId}/send`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    })
    return { success: true, lead: mapLeadToFrontend(r.lead) }
  },

  async ingestWhatsApp(text: string): Promise<{ lead: Lead; message_count: number }> {
    const r: any = await apiFetch('/ingest/whatsapp', {
      method: 'POST',
      body: JSON.stringify({ text }),
    })
    return { lead: mapLeadToFrontend(r.lead), message_count: r.message_count }
  },

  async importCSV(leads: any[]): Promise<number> {
    const r: any = await apiFetch('/ingest/csv', {
      method: 'POST',
      body: JSON.stringify({ leads }),
    })
    return r.count
  },

  async exportLeads(): Promise<string> {
    const leads = await this.getLeads()
    const headers = ['name', 'business', 'email', 'phone', 'stage', 'score', 'channel', 'source', 'lastContact']
    const rows = leads.map(l => [
      l.name, l.business, l.email, l.phone, l.stage, l.score, l.channel || '', l.source, l.lastContact
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    return [headers.join(','), ...rows].join('\n')
  },

  async getGhostScore(leadId: string): Promise<GhostDetectionResult> {
    return apiFetch(`/leads/${leadId}/ghost-score`)
  },

  async getSentimentTimeline(leadId: string): Promise<SentimentTimelineResult> {
    return apiFetch(`/leads/${leadId}/sentiment`)
  },

  async getCompetitorDetection(leadId: string): Promise<CompetitorDetectionResult> {
    return apiFetch(`/leads/${leadId}/competitor-detection`)
  },

  async getContactPredictor(leadId: string): Promise<ContactPredictorResult> {
    return apiFetch(`/leads/${leadId}/contact-predictor`)
  },

  async getSentMessages(leadId: string): Promise<any[]> {
    return apiFetch(`/leads/${leadId}/sent-messages`)
  },

  async getDuplicates(): Promise<DuplicateGroup[]> {
    return apiFetch('/leads/duplicates', { method: 'POST' })
  },

  async mergeLeads(primaryId: string, mergeIds: string[]): Promise<void> {
    await apiFetch('/leads/merge', { method: 'POST', body: JSON.stringify({ primary_id: primaryId, merge_ids: mergeIds }) })
  },

  async enrichLead(leadId: string, data: Record<string, any>): Promise<MapsEnrichmentResult> {
    return apiFetch(`/leads/${leadId}/enrich`, { method: 'POST', body: JSON.stringify(data) })
  },

  async searchBusiness(query: string, apiKey: string): Promise<{ result: { businessName: string; rating: number | null; review_count: number; category: string; address: string; business_status: string | null; place_id: string } | null }> {
    return apiFetch('/maps/search', { method: 'POST', body: JSON.stringify({ query, apiKey }) })
  },

  async detectObjections(leadId: string): Promise<ObjectionMatch[]> {
    const r: any = await apiFetch(`/objections/${leadId}/detect`, { method: 'POST' })
    return r.similarMatches || []
  },

  async getReferralGraph(): Promise<ReferralGraph> {
    return apiFetch('/referrals/graph')
  },

  async addReferral(leadId: string, referredByLeadId?: string, source?: string): Promise<void> {
    await apiFetch('/referrals', { method: 'POST', body: JSON.stringify({ lead_id: leadId, referred_by_lead_id: referredByLeadId, source }) })
  },

  async getAutomationRules(): Promise<AutomationRule[]> {
    return apiFetch('/automation/rules')
  },

  async createAutomationRule(name: string, triggerType: string, config: any): Promise<void> {
    await apiFetch('/automation/rules', { method: 'POST', body: JSON.stringify({ name, trigger_type: triggerType, config }) })
  },

  async checkAutoLost(daysThreshold?: number): Promise<any> {
    return apiFetch('/automation/check-auto-lost', { method: 'POST', body: JSON.stringify({ days_threshold: daysThreshold || 30 }) })
  },

  async undoAutoLost(leadIds: string[], previousStatuses: string[]): Promise<void> {
    await apiFetch('/automation/undo-auto-lost', { method: 'POST', body: JSON.stringify({ lead_ids: leadIds, previous_statuses: previousStatuses }) })
  },

  async getBulkFollowUps(daysSinceThreshold?: number): Promise<BulkFollowUpItem[]> {
    const r: any = await apiFetch('/automation/bulk-followup', { method: 'POST', body: JSON.stringify({ days_since_threshold: daysSinceThreshold || 3 }) })
    return r.leads || []
  },

  async addVoiceNote(leadId: string, transcription: string, durationSeconds?: number): Promise<any> {
    return apiFetch('/voice-notes', { method: 'POST', body: JSON.stringify({ lead_id: leadId, transcription, duration_seconds: durationSeconds || 0 }) })
  },

  async getVoiceNotes(leadId: string): Promise<VoiceNote[]> {
    return apiFetch(`/voice-notes/${leadId}`)
  },

  async createShareableLink(leadId: string, expiresInDays?: number): Promise<ShareableLink> {
    return apiFetch('/share', { method: 'POST', body: JSON.stringify({ lead_id: leadId, expires_in_days: expiresInDays }) })
  },

  async getShareablePage(token: string): Promise<ShareablePageData> {
    return apiFetch(`/share/${token}`)
  },

  async revokeShareableLink(id: string): Promise<void> {
    await apiFetch(`/share/${id}`, { method: 'DELETE' })
  },

  async getWeeklyDigestResult(): Promise<WeeklyDigestResult> {
    return apiFetch('/analytics/founder/weekly-digest')
  },

  async getDailyBriefing(): Promise<DailyBriefingResult> {
    return apiFetch('/analytics/founder/daily-briefing')
  },

  async detectGhostRisk(leadId: string): Promise<GhostRiskResult> {
    return apiFetch('/risk/ghost-language', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) })
  },

  async getPaymentTracker(leadId: string): Promise<PaymentTrackerResult> {
    return apiFetch('/risk/payment-tracker', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) })
  },

  async getColdStartAnalysis(leadId: string): Promise<ColdStartResult> {
    return apiFetch('/risk/cold-start', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) })
  },

  async detectPriceSensitivity(leadId: string): Promise<PriceSensitivityResult> {
    return apiFetch('/intelligence/price-sensitivity', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) })
  },

  async getWinLossBreakdown(): Promise<WinLossBreakdown> {
    return apiFetch('/analytics/win-loss-breakdown')
  },

  async getCrossChannelMatches(): Promise<CrossChannelMatch[]> {
    return apiFetch('/unification/cross-channel-matches')
  },

  async detectChannelSwitch(leadId: string): Promise<ChannelSwitchResult> {
    return apiFetch('/unification/channel-switch', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) })
  },

  async getVoiceFingerprint(): Promise<VoiceFingerprintResult> {
    return apiFetch('/personalization/voice-fingerprint')
  },

  async getRelationshipStage(leadId: string): Promise<RelationshipStageResult> {
    return apiFetch(`/leads/${leadId}/relationship-stage`)
  },

  async getClientHealth(): Promise<ClientHealthResult> {
    return apiFetch('/analytics/client-health')
  },

  async getFollowUpCost(): Promise<{ total_revenue_at_risk: number; leads_untouched: number; avg_deal_value: number; by_priority: { priority: string; count: number; revenue: number; color: string }[] }> {
    return apiFetch('/analytics/followup-cost')
  },

  async getDailyChallenge(): Promise<{ leads: { id: string; name: string; business: string; reason: string }[]; timer_seconds: number; message: string }> {
    return apiFetch('/analytics/daily-challenge')
  },

  async recordWinLoss(data: { leadId: string; reason: string; detail: string; lost_revenue: number }): Promise<{ success: boolean }> {
    return apiFetch('/win-loss/record', { method: 'POST', body: JSON.stringify(data) })
  },

  async detectAnomaly(leadId: string): Promise<AnomalyFlag> {
    return apiFetch(`/leads/${leadId}/anomaly`)
  },

  async getCadenceRecommendation(leadId: string): Promise<CadenceRecommendation> {
    return apiFetch(`/leads/${leadId}/cadence`)
  },

  async getSeasonalAwareness(leadId: string): Promise<SeasonalAwareness> {
    return apiFetch(`/leads/${leadId}/seasonal`)
  },

  async checkMessageQuality(leadId: string, message: string): Promise<MessageQualityResult> {
    return apiFetch('/leads/message-quality', { method: 'POST', body: JSON.stringify({ lead_id: leadId, message }) })
  },

  async checkDuplicateMessage(leadId: string, message: string): Promise<DuplicateCheckResult> {
    return apiFetch('/leads/duplicate-message', { method: 'POST', body: JSON.stringify({ lead_id: leadId, message }) })
  },

  async getPortfolioSuggestions(leadId: string): Promise<PortfolioSuggestion> {
    return apiFetch('/portfolio/suggestions', { method: 'POST', body: JSON.stringify({ lead_id: leadId }) })
  },

  async toggleDemoMode(active: boolean): Promise<{ active: boolean; leads_loaded: number }> {
    return apiFetch('/demo/mode', { method: 'POST', body: JSON.stringify({ active }) })
  },
}
