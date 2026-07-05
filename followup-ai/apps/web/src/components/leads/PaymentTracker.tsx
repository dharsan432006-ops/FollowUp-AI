import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

interface PaymentTrackerProps { leadId: string }

export function PaymentTracker({ leadId }: PaymentTrackerProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['paymentTracker', leadId],
    queryFn: () => LemmaClient.getPaymentTracker(leadId),
    enabled: !!leadId,
  })

  if (isLoading) return <Skeleton className="h-24 w-full" />
  if (!data || !data.has_verbal_agreement) return null

  const statusColor = data.status === 'paid' ? 'text-[#16A34A]' : data.status === 'overdue' ? 'text-[#DC2626]' : 'text-[#F59E0B]'
  const statusBg = data.status === 'paid' ? 'bg-[#16A34A]/10' : data.status === 'overdue' ? 'bg-[#DC2626]/10' : 'bg-[#F59E0B]/10'

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">📋 Payment Tracker</h4>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBg} ${statusColor}`}>
          {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
        </span>
      </div>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-[#78716C]">Verbal agreement</span>
          <span className="text-[#1C1917] dark:text-[#FAFAF9] font-medium">{data.has_verbal_agreement ? 'Yes' : 'No'}</span>
        </div>
        {data.days_since_agreement !== null && (
          <div className="flex justify-between">
            <span className="text-[#78716C]">Days since agreement</span>
            <span className={`font-medium ${data.days_since_agreement > 7 ? 'text-[#DC2626]' : 'text-[#1C1917] dark:text-[#FAFAF9]'}`}>{data.days_since_agreement}d</span>
          </div>
        )}
        {data.deposit_amount && (
          <div className="flex justify-between">
            <span className="text-[#78716C]">Deposit amount</span>
            <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">₹{data.deposit_amount.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-[#78716C]">Contract signed</span>
          <span className="font-medium text-[#1C1917] dark:text-[#FAFAF9]">{data.signed_contract ? 'Yes' : 'No'}</span>
        </div>
      </div>
      {data.recommendation && (
        <p className="text-xs text-[#EA580C] font-medium mt-2 pt-2 border-t border-[#E7E5E4] dark:border-[#292524]">{data.recommendation}</p>
      )}
    </Card>
  )
}
