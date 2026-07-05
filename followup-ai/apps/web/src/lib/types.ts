export type LeadStage = 'new' | 'contacted' | 'interested' | 'negotiating' | 'won' | 'lost'
export type LeadScore = 'hot' | 'warm' | 'cold'
export type PromiseStatus = 'pending' | 'completed' | 'overdue'
export type Channel = 'whatsapp' | 'email' | 'call' | 'instore'

export interface ChatMessage {
  sender: 'lead' | 'you'
  message: string
  timestamp: string
}

export interface GoogleMapsData {
  rating?: number | null
  review_count?: number
  category?: string
  address?: string
  business_status?: string | null
  place_id?: string
}

export interface Lead {
  id: string
  name: string
  business: string
  email: string
  phone: string
  stage: LeadStage
  score: LeadScore
  tags: string[]
  source: string
  lastContact: string
  createdAt: string
  notes: string
  aiSummary?: string
  channel?: Channel
  conversation_history?: ChatMessage[]
  promised_action?: string | null
  promised_deadline?: string | null
  google_maps_data?: GoogleMapsData
  priority_score?: number
  score_reasons?: string[]
  conversion_probability?: number | null
  ghost_score?: number | null
  best_contact_day?: string | null
  best_contact_hour?: string | null
  referral_source?: string | null
  enrichment_signals?: EnrichmentSignal[]
  deal_value?: number | null
}

export interface EnrichmentSignal {
  type: string
  score: number
  detail: string
  impact: 'positive' | 'negative' | 'neutral'
}

export interface Activity {
  id: string
  leadId: string
  type: 'message' | 'note' | 'stage_change' | 'call' | 'email' | 'conversation' | 'meeting'
  content: string
  createdAt: string
  actor: string
}

export interface LeadPromise {
  id: string
  leadId: string
  content: string
  dueDate: string
  status: PromiseStatus
  createdAt: string
}

export interface Conversation {
  id: string
  leadId: string
  platform: string
  date: string
  messages: Message[]
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface FollowUp {
  id: string
  leadId: string
  leadName: string
  reason: string
  priority: 'high' | 'medium' | 'low'
  dueDate: string
  status?: 'pending' | 'done' | 'skipped'
}

export interface Task {
  id: string
  leadId?: string
  title: string
  owner: string
  dueDate?: string
  status: 'todo' | 'done'
  createdAt: string
}

export interface DashboardStats {
  totalLeads: number
  hotLeads: number
  followupsToday: number
  lostThisMonth: number
  avgTimeToClose: number
  winRate: number
}

export interface RegretItem {
  lead: Lead
  reasons: string[]
  risk_level: 'high' | 'medium' | 'low'
}

export interface DealInsight {
  insight_type: 'behavioral' | 'trend' | 'recommendation'
  title: string
  description: string
  chart_data: Array<{ name: string; value: number; fill: string }>
  sample_size: number
  supporting_lead_ids: string[]
  supporting_lead_names: string[]
  correlation_strength: 'strong' | 'moderate' | 'weak' | 'none'
  correlation_detail: string
  tested_variable: string
  actionability_score: number
  actionable_lead_ids: string[]
  actionable_lead_names: string[]
  actionable_message: string | null
}

export interface PitchResult {
  action_type: string
  tone: string
  channel: string
  justification: string
  draft: string
}

export interface WeeklyDigest {
  week_start: string
  total_priority: number
  followed_up: number
  total: number
}

export interface GhostDetectionResult {
  probability: number
  confidence: 'high' | 'medium' | 'low'
  factors: GhostFactor[]
  ghost_score: number
}

export interface GhostFactor {
  factor: string
  impact: 'positive' | 'negative' | 'neutral'
  detail: string
}

export interface SentimentTimelineResult {
  timeline: SentimentPoint[]
  trend: number
  average: number
  momentum: number
  biggestPositive: SentimentPoint | null
  biggestDrop: { from: SentimentPoint; to: SentimentPoint; drop: number } | null
}

export interface SentimentPoint {
  activity_id: string
  message: string
  timestamp: string
  score: number
  matches: { positive: string[]; negative: string[] }
}

export interface CompetitorDetectionResult {
  mentions: CompetitorMention[]
  insight: string | null
  recommendedStrategy: string | null
  competitorCount: number
}

export interface CompetitorMention {
  type: string
  keyword: string
  message: string
  sender: string
  timestamp: string
}

export interface ContactPredictorResult {
  bestDay: string
  bestHour: string
  confidence: 'high' | 'medium' | 'low'
  dayDistribution: number[]
  hourDistribution: number[]
  averageResponseLatencyHours: number
  dataPoints: number
}

export interface ObjectionDetection {
  category: string
  keyword: string
  text: string
}

export interface ObjectionMatch {
  objection: ObjectionDetection
  similarResponses: SimilarResponse[]
}

export interface SimilarResponse {
  id: string
  lead_id: string
  lead_name: string
  business_name: string
  objection_category: string
  objection_text: string
  successful_response: string
  business_context: string
  outcome: string
}

export interface ReferralGraph {
  nodes: ReferralNode[]
  edges: ReferralEdge[]
  insights: ReferralInsight[]
}

export interface ReferralNode {
  id: string
  name: string
  business: string
  status: string
  chainPosition: number
}

export interface ReferralEdge {
  source: string
  target: string
  label: string
}

export interface ReferralInsight {
  type: string
  title: string
  value: string
}

export interface DuplicateGroup {
  primaryLeadId: string
  primaryLeadName: string
  matches: DuplicateMatch[]
}

export interface DuplicateMatch {
  leadId: string
  leadName: string
  reason: string
  score: number
}

export interface WeeklyDigestResult {
  weekStart: string
  followupsCompleted: number
  repliesReceived: number
  newLeads: number
  conversionRate: number
  wonDeals: number
  lostDeals: number
  activeLeads: number
  revenueAtRisk: number
  revenueByStage: Record<string, number>
  revenueByPriority: Record<string, number>
}

export interface DailyBriefingResult {
  date: string
  summary: string
  todayFollowUps: number
  needsAttention: BriefingItem[]
  likelyToConvert: BriefingItem[]
  likelyToGoCold: BriefingItem[]
  priorityLeads: BriefingItem[]
}

export interface BriefingItem {
  id: string
  name: string
  priorityScore?: number
  probability?: number
  business?: string
  reason?: string
  stage?: string
  score?: number
}

export interface BulkFollowUpItem {
  leadId: string
  leadName: string
  lastContactDays: number
  draftMessage: string
}

export interface AutomationRule {
  id: string
  name: string
  trigger_type: string
  config: string
  is_active: boolean
}

export interface VoiceNote {
  id: string
  lead_id: string
  transcription: string
  entities: string
  duration_seconds: number
  created_at: string
}

export interface ShareableLink {
  id: string
  token: string
  url: string
  expires_at: string | null
}

export interface ShareablePageData {
  lead: {
    name: string
    business_name: string
    status: string
    ai_summary: string | null
    priority_score: number
    conversion_probability: number | null
    last_contact_date: string
  }
  activities: Array<{ type: string; content: string; occurred_at: string }>
  promises: Array<{ content: string; due_date: string; status: string }>
}

export interface FounderDigest {
  weekly: WeeklyDigestResult
  daily: DailyBriefingResult
}

export interface MapsEnrichmentResult {
  mapsData: GoogleMapsData
  signals: EnrichmentSignal[]
  newSignals: EnrichmentSignal[]
}

export interface EnhancedSendResult {
  success: boolean
  lead: Lead
  activity_id: string
  message_id: string
  waLink?: string
}

export const STAGE_LABELS: Record<LeadStage, string> = {
  new: 'New',
  contacted: 'Contacted',
  interested: 'Interested',
  negotiating: 'Negotiating',
  won: 'Won',
  lost: 'Lost',
}

export const STAGE_COLORS: Record<LeadStage, string> = {
  new: '#78716C',
  contacted: '#3B82F6',
  interested: '#F59E0B',
  negotiating: '#EA580C',
  won: '#16A34A',
  lost: '#DC2626',
}

export const SCORE_COLORS: Record<LeadScore, string> = {
  hot: '#DC2626',
  warm: '#F59E0B',
  cold: '#3B82F6',
}

export const OBJECTION_CATEGORIES = ['price', 'timing', 'trust', 'authority', 'need', 'competitor', 'budget']

export interface GhostRiskResult {
  risk_score: number
  non_committal_phrases: { phrase: string; count: number; context: string }[]
  ghosting_likelihood: 'low' | 'medium' | 'high'
  historical_similar: { outcome: string; count: number }[]
  recommendation: string
}

export interface PaymentTrackerResult {
  has_verbal_agreement: boolean
  days_since_agreement: number | null
  status: 'pending' | 'paid' | 'overdue'
  deposit_amount: number | null
  signed_contract: boolean
  recommendation: string
}

export interface ColdStartResult {
  is_cold_start: boolean
  days_since_creation: number
  engagement_signals: string[]
  scoring_model: 'cold_start' | 'warm'
  adjusted_priority: number
}

export interface PriceSensitivityResult {
  is_price_sensitive: boolean
  triggers: { phrase: string; count: number; context: string }[]
  competitor_mentions: string[]
  historical_responses: { objection: string; response: string; outcome: string }[]
  recommendation: string
}

export interface WinLossReason {
  id: string
  leadId: string
  leadName: string
  reason: 'price' | 'timing' | 'competitor' | 'ghosted' | 'other'
  detail: string
  lost_revenue: number
  created_at: string
}

export interface WinLossBreakdown {
  total_lost: number
  total_won: number
  by_reason: { reason: string; count: number; revenue: number; fill: string }[]
  by_source: { source: string; won: number; lost: number }[]
  recommendation: string
}

export interface CrossChannelMatch {
  id: string
  primary_lead_id: string
  primary_name: string
  matched_channels: { channel: string; value: string }[]
  confidence: number
  status: 'merged' | 'suggested'
}

export interface ChannelSwitchResult {
  lead_id: string
  lead_name: string
  primary_channel: string
  silent_days: number
  alternative_channels: string[]
  last_activity: { channel: string; timestamp: string }[]
  recommendation: string
}

export interface VoiceFingerprintResult {
  traits: { trait: string; value: string; score: number }[]
  style_summary: string
  sample_count: number
  last_updated: string
}

export interface RelationshipStageResult {
  stage: 'cold_outreach' | 'exploring' | 'negotiating' | 'near_close' | 'repeat_client'
  confidence: number
  signals: string[]
  recommended_tone: string
}

export interface ClientHealthResult {
  score: number
  trend: 'improving' | 'stable' | 'declining'
  signals: { name: string; value: number; status: 'positive' | 'neutral' | 'negative' }[]
  repeat_purchase_likelihood: number
  recommendation: string
}

export interface ConfidenceInfo {
  data_points: number
  data_source: string
  confidence: 'high' | 'medium' | 'low'
  label: string
}

export interface AnomalyFlag {
  has_anomaly: boolean
  type: 'contradiction' | 'unusual_pattern' | null
  description: string | null
  signals: { statement1: string; statement2: string; timestamp1: string; timestamp2: string }[]
}

export interface CadenceRecommendation {
  lead_type: string
  recommended_interval_days: number
  reasoning: string
  historical_best_interval: number
  channel_preference: string
}

export interface SeasonalAwareness {
  stalled_since: string | null
  reason: 'holiday' | 'weekend' | 'end_of_month' | 'unknown' | null
  recommended_resurface_date: string | null
  is_stalled: boolean
}

export interface MessageQualityResult {
  score: number
  too_long: boolean
  too_pushy: boolean
  too_passive: boolean
  length_score: number
  tone_score: number
  suggestions: string[]
}

export interface DuplicateCheckResult {
  is_duplicate: boolean
  similarity: number
  previous_message: string | null
  previous_date: string | null
}

export interface PortfolioItem {
  id: string
  title: string
  category: string
  description: string
  url: string
  match_reason: string
}

export interface PortfolioSuggestion {
  items: PortfolioItem[]
  lead_category: string
}

export interface DemoModeState {
  active: boolean
  leads_loaded: number
}
