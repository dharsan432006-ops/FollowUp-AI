import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useState } from 'react'
import type { SentimentPoint } from '../../lib/types'

interface SentimentTimelineProps { leadId: string }

export function SentimentTimeline({ leadId }: SentimentTimelineProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['sentiment', leadId],
    queryFn: () => LemmaClient.getSentimentTimeline(leadId),
    enabled: !!leadId,
  })
  const [hovered, setHovered] = useState<SentimentPoint | null>(null)

  if (isLoading) return <Skeleton className="h-48 w-full" />
  if (!data || data.timeline.length === 0) return null

  const { timeline, trend, average, momentum, biggestPositive, biggestDrop } = data
  const scores = timeline.map(p => p.score)
  const minScore = Math.min(...scores, -5)
  const maxScore = Math.max(...scores, 5)
  const range = maxScore - minScore || 1

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Sentiment Timeline</h3>
        <div className="flex items-center gap-3 text-xs">
          <span className={`font-medium ${trend > 0 ? 'text-[#16A34A]' : trend < 0 ? 'text-[#DC2626]' : 'text-[#78716C]'}`}>
            Trend: {trend > 0 ? '+' : ''}{trend.toFixed(1)}
          </span>
          <span className="text-[#78716C]">Avg: {average.toFixed(1)}</span>
          <span className={`font-medium ${momentum > 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
            Mom: {momentum > 0 ? '+' : ''}{momentum.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="relative h-40 mb-2">
        <svg viewBox={`0 0 ${timeline.length * 40} 160`} className="w-full h-full" preserveAspectRatio="none">
          <line x1="0" y1="80" x2={timeline.length * 40} y2="80" stroke="#E7E5E4" strokeWidth="1" strokeDasharray="4" />
          {timeline.map((point, i) => {
            const x = i * 40 + 20
            const y = 80 - ((point.score - minScore) / range) * 120
            return (
              <g key={point.activity_id}>
                {i > 0 && (() => {
                  const px = (i - 1) * 40 + 20
                  const py = 80 - ((timeline[i - 1].score - minScore) / range) * 120
                  return <line x1={px} y1={py} x2={x} y2={y} stroke="#EA580C" strokeWidth="2" />
                })()}
                <circle cx={x} cy={y} r="4" fill={point.score >= 0 ? '#16A34A' : '#DC2626'}
                  className="cursor-pointer hover:r-6 transition-all"
                  onMouseEnter={() => setHovered(point)}
                  onMouseLeave={() => setHovered(null)}
                />
              </g>
            )
          })}
        </svg>
      </div>

      {hovered && (
        <div className="bg-[#1C1917] dark:bg-[#FAFAF9] text-white dark:text-[#1C1917] text-xs rounded-lg p-2 mb-2">
          <p className="font-medium truncate">{hovered.message.slice(0, 80)}</p>
          <p className="text-[#A8A29E] dark:text-[#78716C]">{new Date(hovered.timestamp).toLocaleString()} · Score: {hovered.score}</p>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[#78716C]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
          <span>Best: {biggestPositive ? `${biggestPositive.score} (${new Date(biggestPositive.timestamp).toLocaleDateString()})` : 'N/A'}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
          <span>Drop: {biggestDrop ? `${biggestDrop.drop.toFixed(1)}pts` : 'N/A'}</span>
        </div>
      </div>
    </Card>
  )
}
