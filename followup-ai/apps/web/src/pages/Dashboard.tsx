import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatCards } from '../components/dashboard/StatCards'
import { TodaysFollowups } from '../components/dashboard/TodaysFollowups'
import { RecentConversations } from '../components/dashboard/RecentConversations'
import { GhostedLeadsWidget } from '../components/dashboard/GhostedLeadsWidget'
import { CSVImportModal } from '../components/leads/CSVImportModal'
import { DuplicateDetector } from '../components/leads/DuplicateDetector'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useLeads, useCreateLead } from '../hooks/useLeads'
import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../lib/lemma-client'
import { StageBadge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import type { WeeklyDigestResult, DailyBriefingResult } from '../lib/types'
import { FollowUpCost } from '../components/dashboard/FollowUpCost'
import { DailyChallengeNudge } from '../components/dashboard/DailyChallengeNudge'
import { VoiceFingerprint } from '../components/dashboard/VoiceFingerprint'
import { ClientHealthWidget } from '../components/dashboard/ClientHealthWidget'
import { DemoMode } from '../components/shared/DemoMode'

export function Dashboard() {
  const [csvOpen, setCsvOpen] = useState(false)
  const { data: leads, isLoading } = useLeads()
  const createLead = useCreateLead()
  const warmLeads = leads?.filter(l => l.score === 'warm' && l.stage !== 'won' && l.stage !== 'lost')

  const { data: weeklyDigest, isLoading: digestLoading } = useQuery({
    queryKey: ['founderWeeklyDigest'],
    queryFn: () => LemmaClient.getWeeklyDigestResult(),
  })

  const { data: dailyBriefing, isLoading: briefingLoading } = useQuery({
    queryKey: ['founderDailyBriefing'],
    queryFn: () => LemmaClient.getDailyBriefing(),
  })

  if (!isLoading && leads && leads.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mb-6">Dashboard</h1>
        <div className="bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-xl p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-[#F5F5F4] dark:bg-[#292524] flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-[#78716C]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
          <h2 className="text-xl font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-2">No leads yet</h2>
          <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mb-6 max-w-sm mx-auto">
            Add your first lead or import a CSV to get started with FollowUp AI.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/leads"><Button>Add Your First Lead</Button></Link>
            <Button variant="secondary" onClick={() => setCsvOpen(true)}>Import CSV</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Dashboard</h1>
        <span className="text-sm text-[#78716C] dark:text-[#A8A29E]">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>

      <DemoMode />

      <StatCards />

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <TodaysFollowups />
        <RecentConversations />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <DailyChallengeNudge />
        <FollowUpCost />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <GhostedLeadsWidget />
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Warm Leads</h2>
            <span className="text-xs text-[#F59E0B] font-medium bg-[#F59E0B]/5 px-2 py-1 rounded-full">
              {warmLeads?.length || 0} nurture candidates
            </span>
          </div>
          <div className="space-y-2">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-[#E7E5E4]" />
                  <div className="flex-1 space-y-1">
                    <div className="h-4 w-24 bg-[#E7E5E4] rounded" />
                    <div className="h-3 w-16 bg-[#E7E5E4] rounded" />
                  </div>
                  <div className="h-5 w-14 bg-[#E7E5E4] rounded-full" />
                </div>
              ))
            ) : (
              warmLeads?.map((item: any) => (
                <Link key={item.id} to={`/leads/${item.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors duration-150">
                  <div className="w-8 h-8 rounded-full bg-[#F59E0B]/10 flex items-center justify-center text-sm font-medium text-[#F59E0B]">
                    {item.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] truncate">{item.name}</p>
                    <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">{item.business}</p>
                  </div>
                  <StageBadge stage={item.stage} />
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <VoiceFingerprint />
        <ClientHealthWidget />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div>
          <DuplicateDetector />
        </div>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Founder Dashboard</h2>
            <Link to="/digest">
              <Button size="sm" variant="ghost">Full Digest →</Button>
            </Link>
          </div>

          {digestLoading || briefingLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ) : (
            <div className="space-y-4">
              {weeklyDigest && (
                <div>
                  <p className="text-xs font-medium text-[#78716C] uppercase tracking-wider mb-2">Weekly Digest</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                      <p className="text-lg font-bold text-[#16A34A]">{(weeklyDigest as WeeklyDigestResult).followupsCompleted}</p>
                      <p className="text-[10px] text-[#78716C]">Follow-ups</p>
                    </div>
                    <div className="text-center p-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                      <p className="text-lg font-bold text-[#F59E0B]">{(weeklyDigest as WeeklyDigestResult).repliesReceived}</p>
                      <p className="text-[10px] text-[#78716C]">Replies</p>
                    </div>
                    <div className="text-center p-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                      <p className="text-lg font-bold text-[#EA580C]">{(weeklyDigest as WeeklyDigestResult).conversionRate}%</p>
                      <p className="text-[10px] text-[#78716C]">Conversion</p>
                    </div>
                  </div>
                </div>
              )}

              {dailyBriefing && (
                <div>
                  <p className="text-xs font-medium text-[#78716C] uppercase tracking-wider mb-2">Today's Briefing</p>
                  <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9] mb-2">{(dailyBriefing as DailyBriefingResult).summary}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#EA580C] font-medium">{(dailyBriefing as DailyBriefingResult).todayFollowUps} follow-ups today</span>
                    <span className="text-[#78716C]">
                      {(dailyBriefing as DailyBriefingResult).needsAttention.length} need attention · {(dailyBriefing as DailyBriefingResult).likelyToConvert.length} likely to convert
                    </span>
                  </div>
                </div>
              )}

              {!weeklyDigest && !dailyBriefing && (
                <p className="text-sm text-[#78716C]">No briefing data available yet. Continue using the CRM to generate insights.</p>
              )}
            </div>
          )}
        </Card>
      </div>

      <CSVImportModal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        onImport={(newLeads) => { newLeads.forEach((l) => createLead.mutate(l as any)) }}
        existingLeads={leads || []}
      />
    </div>
  )
}
