import { useState } from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { usePromises, useUpdatePromise, useAddPromise } from '../../hooks/usePromises'

interface PromisesPanelProps {
  leadId: string
}

export function PromisesPanel({ leadId }: PromisesPanelProps) {
  const { data: promises, isLoading } = usePromises(leadId)
  const updatePromise = useUpdatePromise()
  const addPromise = useAddPromise()
  const [newPromise, setNewPromise] = useState('')
  const [newDue, setNewDue] = useState('')
  const [showForm, setShowForm] = useState(false)

  const handleToggle = (id: string, currentStatus: string) => {
    updatePromise.mutate({ id, data: { status: currentStatus === 'completed' ? 'pending' : 'completed' } })
  }

  const handleAdd = async () => {
    if (!newPromise.trim()) return
    await addPromise.mutateAsync({
      leadId,
      content: newPromise.trim(),
      dueDate: newDue || new Date(Date.now() + 7 * 86400000).toISOString(),
      status: 'pending',
    })
    setNewPromise('')
    setNewDue('')
    setShowForm(false)
  }

  const isOverdue = (date: string) => new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString()

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Promises</h3>
        <Button variant="ghost" size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add'}
        </Button>
      </div>

      {showForm && (
        <div className="mb-4 p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg space-y-2">
          <Input placeholder="What did you promise?" value={newPromise} onChange={(e) => setNewPromise(e.target.value)} />
          <Input type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
          <div className="flex justify-end">
            <Button size="sm" onClick={handleAdd} disabled={!newPromise.trim() || addPromise.isPending}>
              {addPromise.isPending ? 'Adding...' : 'Add Promise'}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {(isLoading ? Array.from({ length: 2 }) : promises)?.map((item: any, i: number) => {
          if (isLoading) {
            return (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg animate-pulse">
                <div className="w-4 h-4 rounded border border-[#E7E5E4] dark:border-[#292524]" />
                <div className="flex-1 h-4 bg-[#E7E5E4] dark:bg-[#292524] rounded" />
              </div>
            )
          }
          const overdue = item.status === 'pending' && isOverdue(item.dueDate)
          return (
            <div
              key={item.id}
              className={`flex items-start gap-3 p-2.5 rounded-lg transition-all duration-150 cursor-pointer ${item.status === 'completed' ? 'opacity-60' : overdue ? 'bg-[#DC2626]/5 border border-[#DC2626]/20' : 'hover:bg-[#F5F5F4] dark:hover:bg-[#292524]'}`}
              onClick={() => handleToggle(item.id, item.status)}
            >
              <div className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${item.status === 'completed' ? 'bg-[#16A34A] border-[#16A34A]' : overdue ? 'border-[#DC2626]' : 'border-[#A8A29E]'}`}>
                {item.status === 'completed' && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${item.status === 'completed' ? 'line-through text-[#A8A29E]' : 'text-[#1C1917] dark:text-[#FAFAF9]'}`}>
                  {item.content}
                </p>
                <p className={`text-xs mt-0.5 ${overdue ? 'text-[#DC2626] font-medium' : 'text-[#A8A29E]'}`}>
                  {overdue ? 'Overdue · ' : ''}Due {new Date(item.dueDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
