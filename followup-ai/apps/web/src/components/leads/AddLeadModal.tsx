import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { useCreateLead } from '../../hooks/useLeads'

interface AddLeadModalProps {
  open: boolean
  onClose: () => void
}

export function AddLeadModal({ open, onClose }: AddLeadModalProps) {
  const [name, setName] = useState('')
  const [business, setBusiness] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [source, setSource] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const createLead = useCreateLead()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Name is required')
      return
    }
    setError('')
    await createLead.mutateAsync({ name, business, email, phone, source, notes })
    setName('')
    setBusiness('')
    setEmail('')
    setPhone('')
    setSource('')
    setNotes('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Add New Lead">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Name *" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} error={error} />
        <Input label="Business" placeholder="Company name" value={business} onChange={(e) => setBusiness(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Email" type="email" placeholder="email@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Phone" placeholder="+1 (555) 000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <Input label="Source" placeholder="How did you find them?" value={source} onChange={(e) => setSource(e.target.value)} />
        <Textarea label="Notes" placeholder="Any initial notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={createLead.isPending}>
            {createLead.isPending ? 'Adding...' : 'Add Lead'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
