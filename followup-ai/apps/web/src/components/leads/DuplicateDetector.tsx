import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Skeleton'
import { useToast } from '../../store/useToast'
import { useState } from 'react'
import type { DuplicateGroup } from '../../lib/types'

interface DuplicateDetectorProps { onLeadMerged?: () => void }

export function DuplicateDetector({ onLeadMerged }: DuplicateDetectorProps) {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['duplicates'],
    queryFn: () => LemmaClient.getDuplicates(),
  })
  const [mergingId, setMergingId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { addToast } = useToast()

  const mergeMutation = useMutation({
    mutationFn: ({ primaryId, mergeIds }: { primaryId: string; mergeIds: string[] }) =>
      LemmaClient.mergeLeads(primaryId, mergeIds),
    onSuccess: () => {
      addToast('Leads merged successfully', 'success')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      queryClient.invalidateQueries({ queryKey: ['duplicates'] })
      onLeadMerged?.()
    },
    onError: (e: any) => addToast(`Merge failed: ${e.message}`, 'error'),
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />

  const groups: DuplicateGroup[] = data || []

  if (groups.length === 0) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-[#16A34A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] text-sm">No Duplicates Found</h3>
        </div>
        <p className="text-xs text-[#78716C]">All leads appear to be unique.</p>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Duplicate Detector</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#EA580C] font-medium">{groups.length} group(s)</span>
          <Button variant="ghost" size="sm" onClick={() => refetch()}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        {groups.map((group) => (
          <div key={group.primaryLeadId} className="border border-[#E7E5E4] dark:border-[#292524] rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{group.primaryLeadName}</span>
                <span className="text-xs text-[#78716C]">(primary)</span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setMergingId(group.primaryLeadId)
                  mergeMutation.mutate({
                    primaryId: group.primaryLeadId,
                    mergeIds: group.matches.map(m => m.leadId),
                  })
                }}
                disabled={mergingId === group.primaryLeadId}
              >
                {mergingId === group.primaryLeadId ? 'Merging...' : `Merge ${group.matches.length}`}
              </Button>
            </div>
            {group.matches.map((match) => (
              <div key={match.leadId} className="flex items-center gap-2 ml-4 py-1 text-xs text-[#78716C]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                <span className="font-medium">{match.leadName}</span>
                <span className="text-[#A8A29E]">· {match.reason}</span>
                <span className={`ml-auto font-medium ${match.score >= 90 ? 'text-[#DC2626]' : 'text-[#F59E0B]'}`}>
                  {match.score}% match
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Card>
  )
}
