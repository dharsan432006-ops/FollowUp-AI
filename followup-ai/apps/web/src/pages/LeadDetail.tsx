import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLead } from '../hooks/useLeads'
import { LeadDetailHeader } from '../components/leads/LeadDetailHeader'
import { AISummaryCard } from '../components/leads/AISummaryCard'
import { PromisesPanel } from '../components/leads/PromisesPanel'
import { NextActionCard } from '../components/leads/NextActionCard'
import { TimelineFeed } from '../components/leads/TimelineFeed'
import { GhostDetectorBadge } from '../components/leads/GhostDetectorBadge'
import { SentimentTimeline } from '../components/leads/SentimentTimeline'
import { ObjectionLibraryCard } from '../components/leads/ObjectionLibraryCard'
import { SendItForReal } from '../components/leads/SendItForReal'
import { ContactPredictorCard } from '../components/leads/ContactPredictorCard'
import { MapsEnrichmentCard } from '../components/leads/MapsEnrichmentCard'
import { VoiceNoteRecorder } from '../components/leads/VoiceNoteRecorder'
import { CompetitorInsightCard } from '../components/leads/CompetitorInsightCard'
import { DraftReplyModal } from '../components/leads/DraftReplyModal'
import { ScheduleFollowUpModal } from '../components/leads/ScheduleFollowUpModal'
import { MeetingNotesParser } from '../components/assistant/MeetingNotesParser'
import { Skeleton } from '../components/ui/Skeleton'
import { Button } from '../components/ui/Button'
import { GhostRiskLanguage } from '../components/leads/GhostRiskLanguage'
import { PriceSensitivityDetector } from '../components/leads/PriceSensitivityDetector'
import { RelationshipStageBadge } from '../components/leads/RelationshipStageBadge'
import { PaymentTracker } from '../components/leads/PaymentTracker'
import { ColdStartDetector } from '../components/leads/ColdStartDetector'
import { ChannelSwitchDetector } from '../components/queue/ChannelSwitchDetector'
import { ShowYourWork } from '../components/shared/ShowYourWork'
import { WinLossReasonModal } from '../components/queue/WinLossReasonModal'
import { AnomalyFlag } from '../components/leads/AnomalyFlag'
import { CadenceRecommender } from '../components/leads/CadenceRecommender'
import { SeasonalAwareness } from '../components/leads/SeasonalAwareness'

export function LeadDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: lead, isLoading } = useLead(id)
  const [draftOpen, setDraftOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [meetingParserOpen, setMeetingParserOpen] = useState(false)
  const [winLossOpen, setWinLossOpen] = useState(false)
  const [replyDraft, setReplyDraft] = useState('')

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-2">Lead not found</h2>
        <p className="text-[#78716C] dark:text-[#A8A29E] mb-6">The lead you're looking for doesn't exist.</p>
        <Link to="/leads"><Button variant="secondary">Back to Leads</Button></Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <Link to="/leads" className="text-sm text-[#78716C] dark:text-[#A8A29E] hover:text-[#EA580C] flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Leads
        </Link>
      </div>

      <LeadDetailHeader lead={lead} />

      <div className="mt-4">
        <GhostDetectorBadge leadId={lead.id} />
      </div>

      <div className="grid lg:grid-cols-5 gap-4 mt-4">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setScheduleOpen(true)} title="Schedule Follow-up">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              <span className="hidden sm:inline">Schedule</span>
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setMeetingParserOpen(true)} title="Parse Meeting Notes">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span className="hidden sm:inline">Parse Meeting Notes</span>
            </Button>
            {(lead.stage === 'lost' || lead.stage === 'won') && (
              <Button size="sm" variant="secondary" onClick={() => setWinLossOpen(true)} title="Tag Win/Loss Reason">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                <span className="hidden sm:inline">Tag Reason</span>
              </Button>
            )}
          </div>
          <ShowYourWork
            prompt={`Analyze lead ${lead.name} from ${lead.business}. Stage: ${lead.stage}, Score: ${lead.score}, Last contact: ${lead.lastContact}. Conversation: ${lead.conversation_history?.length || 0} messages.`}
            reasoning={`1. Check conversation history for engagement level\n2. Evaluate stage progression velocity\n3. Score based on recency of last contact\n4. Consider source and channel effectiveness\n5. Factor in promises and their statuses`}
          >
            <AISummaryCard leadId={lead.id} />
          </ShowYourWork>
          <RelationshipStageBadge leadId={lead.id} />
          <AnomalyFlag leadId={lead.id} />
          <SentimentTimeline leadId={lead.id} />
          <ObjectionLibraryCard leadId={lead.id} onUseResponse={(text) => setReplyDraft(text)} />
          <ContactPredictorCard leadId={lead.id} />
          <MapsEnrichmentCard
            leadId={lead.id}
            currentMapsData={lead.google_maps_data}
            currentSignals={lead.enrichment_signals}
          />
          <CompetitorInsightCard leadId={lead.id} />
          <PromisesPanel leadId={lead.id} />
          <NextActionCard leadId={lead.id} onDraftReply={() => setDraftOpen(true)} />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <GhostRiskLanguage leadId={lead.id} />
          <PriceSensitivityDetector leadId={lead.id} />
          <PaymentTracker leadId={lead.id} />
          <ColdStartDetector leadId={lead.id} />
          <ChannelSwitchDetector leadId={lead.id} />
          <CadenceRecommender leadId={lead.id} />
          <SeasonalAwareness leadId={lead.id} />
          <SendItForReal lead={lead} draft={replyDraft} />
          <VoiceNoteRecorder leadId={lead.id} leadName={lead.name} />
          <TimelineFeed leadId={lead.id} />
        </div>
      </div>

      <DraftReplyModal open={draftOpen} onClose={() => setDraftOpen(false)} leadName={lead.name} leadId={lead.id} />
      <ScheduleFollowUpModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} leadId={lead.id} leadName={lead.name} />
      <MeetingNotesParser open={meetingParserOpen} onClose={() => setMeetingParserOpen(false)} leadId={lead.id} />
      <WinLossReasonModal open={winLossOpen} onClose={() => setWinLossOpen(false)} leadId={lead.id} leadName={lead.name} />
    </div>
  )
}
