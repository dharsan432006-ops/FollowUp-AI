import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { useCreateFollowUp } from '../../hooks/useLeads'

interface ScheduleFollowUpModalProps {
  open: boolean
  onClose: () => void
  leadId: string
  leadName: string
}

export function ScheduleFollowUpModal({ open, onClose, leadId, leadName }: ScheduleFollowUpModalProps) {
  const [reason, setReason] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium')
  const [error, setError] = useState('')
  const createFollowUp = useCreateFollowUp()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dueDate) {
      setError('Due date is required')
      return
    }
    if (!reason.trim()) {
      setError('Reason is required')
      return
    }
    setError('')
    await createFollowUp.mutateAsync({
      leadId,
      leadName,
      reason: reason.trim(),
      priority,
      dueDate: new Date(dueDate).toISOString(),
    })
    setReason('')
    setDueDate('')
    setPriority('medium')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={`Schedule Follow-up — ${leadName}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          label="Reason"
          placeholder="Why are you following up?"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="min-h-[80px]"
        />
        <Input
          label="Due Date"
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
            className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#1C1917] dark:text-[#FAFAF9] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        {error && <span className="text-xs text-[#DC2626]">{error}</span>}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={createFollowUp.isPending}>
            {createFollowUp.isPending ? 'Scheduling...' : 'Schedule'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
