import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../lib/lemma-client'
import { useToast } from '../store/useToast'

export function useActivities(leadId?: string) {
  return useQuery({
    queryKey: ['activities', leadId],
    queryFn: () => LemmaClient.getActivities(leadId),
  })
}

export function useAddActivity() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: (data: Parameters<typeof LemmaClient.addActivity>[0]) => LemmaClient.addActivity(data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['activities'] })
      if (variables.leadId) {
        qc.invalidateQueries({ queryKey: ['activities', variables.leadId] })
      }
      addToast('Activity added', 'success')
    },
    onError: () => { addToast('Failed to add activity', 'error') },
  })
}
