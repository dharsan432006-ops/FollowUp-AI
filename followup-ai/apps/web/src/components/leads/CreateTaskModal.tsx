import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input, Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { useCreateTask } from '../../hooks/useLeads'

interface CreateTaskModalProps {
  open: boolean
  onClose: () => void
  leadId?: string
}

export function CreateTaskModal({ open, onClose, leadId }: CreateTaskModalProps) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')
  const createTask = useCreateTask()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Title is required')
      return
    }
    setError('')
    await createTask.mutateAsync({
      title: title.trim(),
      leadId,
      owner: 'You',
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      status: 'todo',
    })
    setTitle('')
    setDueDate('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Create Task">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          label="Task Title *"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={error}
          className="min-h-[60px]"
        />
        <Input
          label="Due Date (optional)"
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={createTask.isPending}>
            {createTask.isPending ? 'Creating...' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
