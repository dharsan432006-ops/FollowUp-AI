import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../lib/lemma-client'
import { useToast } from '../store/useToast'

export function usePromises(leadId?: string) {
  return useQuery({
    queryKey: ['promises', leadId],
    queryFn: () => LemmaClient.getPromises(leadId),
  })
}

export function useUpdatePromise() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof LemmaClient.updatePromise>[1] }) =>
      LemmaClient.updatePromise(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['promises'] })
      addToast('Promise updated', 'success')
    },
    onError: () => { addToast('Failed to update promise', 'error') },
  })
}

export function useAddPromise() {
  const qc = useQueryClient()
  const { addToast } = useToast()
  return useMutation({
    mutationFn: (data: Parameters<typeof LemmaClient.addPromise>[0]) => LemmaClient.addPromise(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['promises'] })
      addToast('Promise created', 'success')
    },
    onError: () => { addToast('Failed to create promise', 'error') },
  })
}
