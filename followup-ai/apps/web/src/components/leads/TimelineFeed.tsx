import { useState } from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Input'
import { useActivities, useAddActivity } from '../../hooks/useActivities'

interface TimelineFeedProps {
  leadId: string
}

const activityIcons: Record<string, string> = {
  message: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  note: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  stage_change: 'M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4',
  call: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z',
  email: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  meeting: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
}

export function TimelineFeed({ leadId }: TimelineFeedProps) {
  const { data: activities, isLoading } = useActivities(leadId)
  const addActivity = useAddActivity()
  const [inputMode, setInputMode] = useState<'hidden' | 'note' | 'conversation' | 'meeting'>('hidden')
  const [newNote, setNewNote] = useState('')

  const handleAdd = async (type: string) => {
    if (!newNote.trim()) return
    await addActivity.mutateAsync({
      leadId,
      type: type as any,
      content: newNote.trim(),
      actor: 'You',
    })
    setNewNote('')
    setInputMode('hidden')
  }

  const inputModes = [
    { id: 'note' as const, label: 'Note', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
    { id: 'conversation' as const, label: 'Paste Chat', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
    { id: 'meeting' as const, label: 'Meeting Notes', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  ]

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Timeline</h3>
      </div>

      {/* Input mode selector */}
      {inputMode === 'hidden' ? (
        <div className="flex gap-2 mb-4">
          {inputModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setInputMode(mode.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#78716C] dark:text-[#A8A29E] border border-[#E7E5E4] dark:border-[#292524] hover:border-[#EA580C]/30 hover:text-[#EA580C] transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={mode.icon} />
              </svg>
              {mode.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="mb-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase">
              {inputMode === 'note' ? 'Add Note' : inputMode === 'conversation' ? 'Paste WhatsApp/Email Conversation' : 'Paste Meeting Notes'}
            </span>
            <button onClick={() => setInputMode('hidden')} className="text-xs text-[#78716C] hover:text-[#EA580C] cursor-pointer">Cancel</button>
          </div>
          <Textarea
            placeholder={inputMode === 'note' ? 'Write a note...' : inputMode === 'conversation' ? 'Paste the raw conversation text here...' : 'Paste meeting notes or transcript here...'}
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="min-h-[100px]"
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={() => handleAdd(inputMode)} disabled={!newNote.trim() || addActivity.isPending}>
              {addActivity.isPending ? 'Adding...' : 'Add to Timeline'}
            </Button>
          </div>
        </div>
      )}

      {/* Timeline items */}
      <div className="space-y-0">
        {(isLoading ? Array.from({ length: 3 }) : activities)?.map((item: any, i: number) => {
          if (isLoading) {
            return (
              <div key={i} className="flex gap-3 py-3">
                <div className="w-8 h-8 rounded-full bg-[#E7E5E4] dark:bg-[#292524] animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded animate-pulse w-1/3" />
                  <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded animate-pulse w-2/3" />
                </div>
              </div>
            )
          }
          return (
            <div key={item.id} className="flex gap-3 py-3 border-b border-[#F5F5F4] dark:border-[#292524] last:border-0">
              <div className="w-8 h-8 rounded-full bg-[#F5F5F4] dark:bg-[#292524] flex items-center justify-center text-[#78716C] shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={activityIcons[item.type] || activityIcons.note} />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium uppercase text-[#A8A29E]">{item.type}</span>
                  <span className="text-xs text-[#A8A29E]">· {item.actor}</span>
                  <span className="text-xs text-[#A8A29E]">· {new Date(item.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-0.5 whitespace-pre-wrap">{item.content}</p>
              </div>
            </div>
          )
        })}
        {!isLoading && activities?.length === 0 && (
          <p className="text-sm text-[#A8A29E] text-center py-6">No activity yet. Add a note or paste a conversation to get started.</p>
        )}
      </div>
    </Card>
  )
}
