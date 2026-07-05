import { useQuery } from '@tanstack/react-query'
import { summarizeConversation, extractPromises, recommendNextAction, draftReply, scoreLead, rankFollowups, chatWithAssistant, classifyIntent, parseMeetingNotes } from '../lib/ai-service'
import type { Lead, Activity, LeadPromise } from '../lib/types'

export function useSummarizeConversation(lead: Lead | null, activities: Activity[], promises: LeadPromise[]) {
  return useQuery({
    queryKey: ['ai-summarize', lead?.id],
    queryFn: () => summarizeConversation(lead!, activities, promises),
    enabled: !!lead && activities.length > 0,
    staleTime: 60000,
  })
}

export function useExtractPromises(lead: Lead | null, activities: Activity[]) {
  return useQuery({
    queryKey: ['ai-promises', lead?.id],
    queryFn: () => extractPromises(lead!, activities),
    enabled: !!lead && activities.length > 0,
    staleTime: 60000,
  })
}

export function useNextAction(lead: Lead | null, activities: Activity[], promises: LeadPromise[]) {
  return useQuery({
    queryKey: ['ai-next-action', lead?.id],
    queryFn: () => recommendNextAction(lead!, activities, promises),
    enabled: !!lead,
    staleTime: 30000,
  })
}

export function useDraftReply(lead: Lead | null, activities: Activity[], nextAction: string, enabled: boolean) {
  return useQuery({
    queryKey: ['ai-draft', lead?.id, nextAction],
    queryFn: () => draftReply(lead!, activities, nextAction),
    enabled: !!lead && enabled && !!nextAction,
    staleTime: 0,
  })
}

export function useScoreLead(lead: Lead | null, activities: Activity[]) {
  return useQuery({
    queryKey: ['ai-score', lead?.id],
    queryFn: () => scoreLead(lead!, activities),
    enabled: !!lead,
    staleTime: 30000,
  })
}

export function useRankFollowups(leads: Lead[], allPromises: LeadPromise[], enabled: boolean) {
  return useQuery({
    queryKey: ['ai-rank-followups'],
    queryFn: () => rankFollowups(leads, allPromises),
    enabled: enabled && leads.length > 0,
    staleTime: 30000,
  })
}

export function useChatAssistant(
  message: string,
  leads: Lead[],
  promises: LeadPromise[],
  conversationHistory: Array<{ role: string; content: string }>,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['ai-chat', message],
    queryFn: () => chatWithAssistant(message, leads, promises, conversationHistory),
    enabled: enabled && !!message,
    staleTime: 0,
  })
}

export function useClassifyIntent(messageText: string, enabled: boolean) {
  return useQuery({
    queryKey: ['ai-intent', messageText],
    queryFn: () => classifyIntent(messageText),
    enabled: enabled && messageText.length > 0,
    staleTime: 0,
  })
}

export function useParseMeetingNotes(rawNotes: string, enabled: boolean) {
  return useQuery({
    queryKey: ['ai-parse-meeting', rawNotes],
    queryFn: () => parseMeetingNotes(rawNotes),
    enabled: enabled && rawNotes.length > 20,
    staleTime: 0,
  })
}
