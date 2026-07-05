import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../lib/lemma-client'

export function usePriorityQueue() {
  return useQuery({
    queryKey: ['priorityQueue'],
    queryFn: () => LemmaClient.getPriorityQueue(),
  })
}

export function useAtRiskLeads() {
  return useQuery({
    queryKey: ['atRiskLeads'],
    queryFn: () => LemmaClient.getAtRiskLeads(),
  })
}

export function useDealInsights() {
  return useQuery({
    queryKey: ['dealInsights'],
    queryFn: () => LemmaClient.getDealInsights(),
  })
}

export function useWeeklyDigest() {
  return useQuery({
    queryKey: ['weeklyDigest'],
    queryFn: () => LemmaClient.getWeeklyDigest(),
  })
}

export function useGeneratePitch(leadId: string | null) {
  return useQuery({
    queryKey: ['pitch', leadId],
    queryFn: () => LemmaClient.generatePitch(leadId!),
    enabled: !!leadId,
  })
}
