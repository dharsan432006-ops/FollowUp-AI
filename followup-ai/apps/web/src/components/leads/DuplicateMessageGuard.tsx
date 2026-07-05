import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'

interface DuplicateMessageGuardProps {
  leadId: string
  message: string
}

export function DuplicateMessageGuard({ leadId, message }: DuplicateMessageGuardProps) {
  const { data } = useQuery({
    queryKey: ['duplicateCheck', leadId, message],
    queryFn: () => LemmaClient.checkDuplicateMessage(leadId, message),
    enabled: !!leadId && message.length > 10,
  })

  if (!data || !data.is_duplicate || message.length <= 10) return null

  return (
    <div className="mt-2 p-2 rounded-lg border border-[#DC2626]/20 bg-[#DC2626]/5">
      <p className="text-xs font-medium text-[#DC2626]">
        ⚠ Very similar to a previous message
      </p>
      <p className="text-[10px] text-[#78716C] mt-0.5">
        {data.similarity}% match · Previously sent {data.previous_date ? new Date(data.previous_date).toLocaleDateString() : 'earlier'}
      </p>
      {data.previous_message && (
        <p className="text-[10px] text-[#A8A29E] mt-1 italic">"{(data.previous_message).slice(0, 80)}..."</p>
      )}
    </div>
  )
}
