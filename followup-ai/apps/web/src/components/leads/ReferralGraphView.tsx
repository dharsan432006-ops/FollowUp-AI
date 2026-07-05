import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useState } from 'react'
import type { ReferralGraph } from '../../lib/types'

interface ReferralGraphViewProps { leadId?: string }

export function ReferralGraphView({ leadId: _leadId }: ReferralGraphViewProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['referralGraph'],
    queryFn: () => LemmaClient.getReferralGraph(),
  })
  const [expandedNode, setExpandedNode] = useState<string | null>(null)

  if (isLoading) return <Skeleton className="h-48 w-full" />

  const graph: ReferralGraph = data || { nodes: [], edges: [], insights: [] }

  if (graph.nodes.length === 0) {
    return (
      <Card className="p-4">
        <p className="text-sm text-[#78716C]">No referral connections yet.</p>
      </Card>
    )
  }

  const maxPosition = Math.max(...graph.nodes.map(n => n.chainPosition), 1)

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Referral Graph</h3>
        <span className="text-xs text-[#78716C]">{graph.nodes.length} leads · {graph.edges.length} connections</span>
      </div>

      <div className="relative overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max" style={{ padding: `0 ${maxPosition * 40}px` }}>
          {Array.from({ length: maxPosition + 1 }).map((_, level) => {
            const levelNodes = graph.nodes.filter(n => n.chainPosition === level)
            if (levelNodes.length === 0) return null
            return (
              <div key={level} className="flex flex-col gap-2 items-center">
                {level > 0 && <div className="text-xs text-[#A8A29E]">Level {level}</div>}
                {levelNodes.map(node => (
                  <div key={node.id} className="relative">
                    <button
                      onClick={() => setExpandedNode(expandedNode === node.id ? null : node.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                        node.status === 'won' ? 'border-[#16A34A]/30 bg-[#16A34A]/5 text-[#16A34A]' :
                        node.status === 'lost' ? 'border-[#DC2626]/30 bg-[#DC2626]/5 text-[#DC2626]' :
                        'border-[#EA580C]/30 bg-[#EA580C]/5 text-[#EA580C]'
                      }`}
                    >
                      <div className="font-semibold">{node.name}</div>
                      {node.business && <div className="text-[10px] opacity-70">{node.business}</div>}
                    </button>
                    {expandedNode === node.id && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 z-10 bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-lg p-2 shadow-lg whitespace-nowrap">
                        {graph.edges.filter(e => e.source === node.id || e.target === node.id).map((e, i) => (
                          <div key={i} className="text-xs text-[#78716C]">
                            {e.label}: {graph.nodes.find(n => n.id === (e.source === node.id ? e.target : e.source))?.name || 'Unknown'}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      {graph.insights.length > 0 && (
        <div className="mt-3 space-y-1 border-t border-[#E7E5E4] dark:border-[#292524] pt-3">
          {graph.insights.map((insight, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#78716C]">
              <span className={`w-1.5 h-1.5 rounded-full ${insight.type === 'positive' ? 'bg-[#16A34A]' : insight.type === 'negative' ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'}`} />
              <span className="font-medium">{insight.title}:</span>
              <span>{insight.value}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
