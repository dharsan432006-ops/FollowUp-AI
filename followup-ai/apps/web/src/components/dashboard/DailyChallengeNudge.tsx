import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

export function DailyChallengeNudge() {
  const [active, setActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(180)
  const { data, refetch } = useQuery({
    queryKey: ['dailyChallenge'],
    queryFn: () => LemmaClient.getDailyChallenge(),
    enabled: active,
  })

  useEffect(() => {
    if (!active) return
    if (timeLeft <= 0) return
    const t = setInterval(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearInterval(t)
  }, [active, timeLeft])

  const startChallenge = () => {
    setActive(true)
    setTimeLeft(180)
    refetch()
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (!active) {
    return (
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">⏱ Daily Challenge</h3>
            <p className="text-sm text-[#78716C] mt-1">Message your top 3 leads in 3 minutes</p>
          </div>
          <Button size="sm" onClick={startChallenge}>Start →</Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-5 border-[#EA580C]/40">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">⏱ {formatTime(timeLeft)}</h3>
        {timeLeft <= 0 && <Button size="sm" onClick={startChallenge}>Try Again</Button>}
      </div>
      {timeLeft > 0 ? (
        <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9] mb-3">{data?.message}</p>
      ) : (
        <p className="text-sm text-[#16A34A] font-medium mb-3">Time's up! How many did you message?</p>
      )}
      <div className="space-y-2">
        {(data?.leads || []).map((lead) => (
          <Link key={lead.id} to={`/leads/${lead.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors">
            <div className="w-8 h-8 rounded-full bg-[#EA580C]/10 flex items-center justify-center text-sm font-medium text-[#EA580C]">
              {lead.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] truncate">{lead.name}</p>
              <p className="text-xs text-[#78716C]">{lead.business} · {lead.reason}</p>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}
