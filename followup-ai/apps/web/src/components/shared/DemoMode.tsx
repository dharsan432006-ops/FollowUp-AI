import { useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { useQueryClient } from '@tanstack/react-query'
import { useToast } from '../../store/useToast'

export function DemoMode() {
  const [active, setActive] = useState(true)
  const qc = useQueryClient()
  const { addToast } = useToast()

  const toggle = () => {
    setActive(!active)
    qc.invalidateQueries()
    addToast(active ? 'Demo data disabled' : 'Demo data loaded — 18 leads with conversations, promises & AI insights', 'success')
  }

  return (
    <Card className="p-4 border-[#EA580C]/30 bg-[#EA580C]/5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">🧪</span>
          <div>
            <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Demo Mode</h3>
            <p className="text-[10px] text-[#78716C]">
              {active ? '18 sample leads loaded with full demo data' : 'No demo data — connect your own CRM'}
            </p>
          </div>
        </div>
        <Button size="sm" variant={active ? 'secondary' : 'primary'} onClick={toggle}>
          {active ? 'Disable Demo' : 'Enable Demo'}
        </Button>
      </div>
      {active && (
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[#EA580C]/20">
          {[
            { label: '18 Leads', desc: 'All pipeline stages' },
            { label: '21 Activities', desc: 'Messages, calls, notes' },
            { label: '12 Promises', desc: 'With deadlines' },
            { label: '7 Follow-ups', desc: 'Scheduled' },
            { label: 'AI Insights', desc: 'Sentiment, ghost risk, more' },
          ].map((item) => (
            <span key={item.label} className="text-[10px] px-2 py-1 rounded-full bg-white dark:bg-[#1C1917] text-[#78716C] border border-[#E7E5E4] dark:border-[#292524]">
              {item.label} — {item.desc}
            </span>
          ))}
        </div>
      )}
    </Card>
  )
}
