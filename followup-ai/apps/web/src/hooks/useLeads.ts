import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../lib/lemma-client'
import { useToast } from '../store/useToast'

export function useLeads() {
  return useQuery({
    queryKey: ['leads'],
    queryFn: () => LemmaClient.getLeads(),
  })
}

export function useLead(id: string | undefined) {
  return useQuery({
    queryKey: ['leads', id],
    queryFn: () => LemmaClient.getLead(id!),
    enabled: !!id,
  })
}

export function useCreateLead() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: (data: Parameters<typeof LemmaClient.createLead>[0]) => LemmaClient.createLead(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['dealInsights'] })
      addToast('Lead created successfully', 'success')
    },
    onError: () => { addToast('Failed to create lead', 'error') },
  })
}

export function useUpdateLead() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof LemmaClient.updateLead>[1] }) =>
      LemmaClient.updateLead(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['dealInsights'] })
      addToast('Lead updated successfully', 'success')
    },
    onError: () => { addToast('Failed to update lead', 'error') },
  })
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => LemmaClient.getDashboardStats(),
  })
}

export function useFollowUps() {
  return useQuery({
    queryKey: ['followups'],
    queryFn: () => LemmaClient.getFollowUps(),
  })
}

export function useGhostedLeads() {
  return useQuery({
    queryKey: ['ghostedLeads'],
    queryFn: () => LemmaClient.getGhostedLeads(),
  })
}

export function useWarmLeads() {
  return useQuery({
    queryKey: ['warmLeads'],
    queryFn: () => LemmaClient.getWarmLeads(),
  })
}

export function useTasks(leadId?: string) {
  return useQuery({
    queryKey: ['tasks', leadId],
    queryFn: () => LemmaClient.getTasks(leadId),
  })
}

export function useCreateTask() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: (data: Parameters<typeof LemmaClient.createTask>[0]) => LemmaClient.createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      addToast('Task created', 'success')
    },
    onError: () => { addToast('Failed to create task', 'error') },
  })
}

export function useUpdateTask() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof LemmaClient.updateTask>[1] }) =>
      LemmaClient.updateTask(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      addToast('Task updated', 'success')
    },
    onError: () => { addToast('Failed to update task', 'error') },
  })
}

export function useConversations(leadId?: string) {
  return useQuery({
    queryKey: ['conversations', leadId],
    queryFn: () => LemmaClient.getConversations(leadId),
  })
}

export function useCreateFollowUp() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: (data: Parameters<typeof LemmaClient.createFollowUp>[0]) => LemmaClient.createFollowUp(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['followups'] })
      addToast('Follow-up scheduled', 'success')
    },
    onError: () => { addToast('Failed to schedule follow-up', 'error') },
  })
}

export function useUpdateFollowUp() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof LemmaClient.updateFollowUp>[1] }) =>
      LemmaClient.updateFollowUp(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['followups'] })
      addToast('Follow-up updated', 'success')
    },
    onError: () => { addToast('Failed to update follow-up', 'error') },
  })
}
