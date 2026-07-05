import { useState } from 'react'
import type { Lead, LeadStage } from '../../lib/types'
import { KanbanColumn } from './KanbanColumn'
import { LostReasonModal } from './LostReasonModal'
import { useUpdateLead } from '../../hooks/useLeads'

interface KanbanBoardProps {
  leads: Lead[]
}

const STAGES: LeadStage[] = ['new', 'contacted', 'interested', 'negotiating', 'won', 'lost']

export function KanbanBoard({ leads }: KanbanBoardProps) {
  const updateLead = useUpdateLead()
  const [lostLeadId, setLostLeadId] = useState<string | null>(null)

  const handleStageChange = (leadId: string, newStage: LeadStage) => {
    updateLead.mutate({ id: leadId, data: { stage: newStage } })
  }

  const handleLostConfirm = (reason: string) => {
    if (lostLeadId) {
      updateLead.mutate({ id: lostLeadId, data: { stage: 'lost', notes: `Lost: ${reason}` } })
      setLostLeadId(null)
    }
  }

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            leads={leads.filter((l) => l.stage === stage)}
            onStageChange={handleStageChange}
            onLostDrop={(id) => setLostLeadId(id)}
          />
        ))}
      </div>
      <LostReasonModal
        open={!!lostLeadId}
        onClose={() => setLostLeadId(null)}
        onConfirm={handleLostConfirm}
      />
    </>
  )
}
