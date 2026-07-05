import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Input'

interface LostReasonModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
}

export function LostReasonModal({ open, onClose, onConfirm }: LostReasonModalProps) {
  const [reason, setReason] = useState('')
  const [selected, setSelected] = useState('')

  const quickReasons = ['Budget constraints', 'Chose competitor', 'No longer interested', 'Timing not right', 'Too expensive']

  const handleConfirm = () => {
    onConfirm(reason || selected || 'Not specified')
    setReason('')
    setSelected('')
  }

  return (
    <Modal open={open} onClose={onClose} title="Move to Lost">
      <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mb-4">Why is this deal lost? Understanding the reason helps improve your sales process.</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {quickReasons.map((r) => (
          <button
            key={r}
            onClick={() => setSelected(r)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition-all cursor-pointer ${selected === r ? 'border-[#DC2626] bg-[#DC2626]/5 text-[#DC2626]' : 'border-[#E7E5E4] dark:border-[#292524] text-[#78716C] dark:text-[#A8A29E] hover:border-[#DC2626]/30'}`}
          >
            {r}
          </button>
        ))}
      </div>
      <Textarea placeholder="Or write a custom reason..." value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex justify-end gap-3 mt-4">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="destructive" onClick={handleConfirm} disabled={!reason && !selected}>
          Move to Lost
        </Button>
      </div>
    </Modal>
  )
}
