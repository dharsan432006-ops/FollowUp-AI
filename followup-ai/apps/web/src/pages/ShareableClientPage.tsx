import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../lib/lemma-client'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { Button } from '../components/ui/Button'
import type { ShareablePageData } from '../lib/types'

export function ShareableClientPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isLoading, error } = useQuery({
    queryKey: ['shareablePage', token],
    queryFn: () => LemmaClient.getShareablePage(token!),
    enabled: !!token,
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#0C0A09] flex items-center justify-center p-4">
        <Card className="p-8 w-full max-w-lg">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4 mb-6" />
          <Skeleton className="h-32 w-full" />
        </Card>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#0C0A09] flex items-center justify-center p-4">
        <Card className="p-8 w-full max-w-lg text-center">
          <div className="w-16 h-16 rounded-full bg-[#DC2626]/10 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-[#DC2626]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-2">Link Not Found</h2>
          <p className="text-sm text-[#78716C] mb-6">This shareable link is invalid or has expired.</p>
          <Link to="/dashboard"><Button variant="secondary">Go to Dashboard</Button></Link>
        </Card>
      </div>
    )
  }

  const pageData: ShareablePageData = data

  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#0C0A09]">
      <div className="max-w-2xl mx-auto p-4 sm:p-8">
        <Card className="p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">{pageData.lead.name}</h1>
              {pageData.lead.business_name && (
                <p className="text-[#78716C]">{pageData.lead.business_name}</p>
              )}
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              pageData.lead.status === 'won' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
              pageData.lead.status === 'lost' ? 'bg-[#DC2626]/10 text-[#DC2626]' :
              'bg-[#EA580C]/10 text-[#EA580C]'
            }`}>
              {pageData.lead.status}
            </span>
          </div>

          {pageData.lead.ai_summary && (
            <div className="bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-4 mb-4">
              <p className="text-xs font-medium text-[#78716C] uppercase tracking-wider mb-1">AI Summary</p>
              <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9]">{pageData.lead.ai_summary}</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
              <p className="text-lg font-bold text-[#EA580C]">{pageData.lead.priority_score}</p>
              <p className="text-[10px] text-[#78716C]">Priority</p>
            </div>
            <div className="text-center p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
              <p className="text-lg font-bold text-[#16A34A]">{pageData.lead.conversion_probability ?? '—'}%</p>
              <p className="text-[10px] text-[#78716C]">Conversion Prob.</p>
            </div>
            <div className="text-center p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
              <p className="text-lg font-bold text-[#78716C]">
                {pageData.lead.last_contact_date ? new Date(pageData.lead.last_contact_date).toLocaleDateString() : '—'}
              </p>
              <p className="text-[10px] text-[#78716C]">Last Contact</p>
            </div>
          </div>
        </Card>

        {pageData.activities.length > 0 && (
          <Card className="p-6 mb-4">
            <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-3">Recent Activity</h2>
            <div className="space-y-3">
              {pageData.activities.map((act, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    act.type === 'message' ? 'bg-[#3B82F6]' :
                    act.type === 'note' ? 'bg-[#F59E0B]' :
                    act.type === 'stage_change' ? 'bg-[#EA580C]' :
                    act.type === 'call' ? 'bg-[#16A34A]' : 'bg-[#78716C]'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9]">{act.content}</p>
                    <p className="text-xs text-[#78716C]">{new Date(act.occurred_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {pageData.promises.length > 0 && (
          <Card className="p-6">
            <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-3">Promises</h2>
            <div className="space-y-2">
              {pageData.promises.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-[#E7E5E4] dark:border-[#292524]">
                  <div>
                    <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9]">{p.content}</p>
                    <p className="text-xs text-[#78716C]">Due: {new Date(p.due_date).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    p.status === 'completed' ? 'bg-[#16A34A]/10 text-[#16A34A]' :
                    p.status === 'overdue' ? 'bg-[#DC2626]/10 text-[#DC2626]' :
                    'bg-[#F59E0B]/10 text-[#F59E0B]'
                  }`}>{p.status}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
