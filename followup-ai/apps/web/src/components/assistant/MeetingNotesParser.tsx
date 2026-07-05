import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Input'
import { useParseMeetingNotes } from '../../hooks/useAI'
import { usePromises, useAddPromise } from '../../hooks/usePromises'

interface MeetingNotesParserProps {
  open: boolean
  onClose: () => void
  leadId?: string
}

export function MeetingNotesParser({ open, onClose, leadId }: MeetingNotesParserProps) {
  const [rawNotes, setRawNotes] = useState('')
  const [showResults, setShowResults] = useState(false)
  const { data: parseResult, isLoading, isError } = useParseMeetingNotes(rawNotes, showResults)
  const { data: promises } = usePromises(leadId)
  const addPromise = useAddPromise()
  const [adding, setAdding] = useState<string | null>(null)

  const handleParse = () => {
    if (rawNotes.trim().length < 20) return
    setShowResults(true)
  }

  const handleReset = () => {
    setRawNotes('')
    setShowResults(false)
  }

  const handleAddPromise = async (item: { text: string; owner: string; due_date: string | null }) => {
    if (!leadId) return
    setAdding(item.text)
    await addPromise.mutateAsync({
      leadId,
      content: item.text,
      dueDate: item.due_date || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: 'pending',
    })
    setAdding(null)
  }

  const existingItems = new Set(promises?.map((p) => p.content.toLowerCase()) || [])

  return (
    <Modal open={open} onClose={onClose} title="Meeting Notes Parser">
      <div className="space-y-4">
        <p className="text-sm text-[#78716C] dark:text-[#A8A29E]">
          Paste meeting notes or a transcript and AI will extract action items.
        </p>

        <Textarea
          placeholder="Paste meeting notes here...&#10;&#10;Example:&#10;Discussed Q3 marketing strategy with Sarah.&#10;Action: Send proposal by Friday.&#10;Action: Prepare budget breakdown."
          value={rawNotes}
          onChange={(e) => setRawNotes(e.target.value)}
          className="min-h-[160px]"
          disabled={showResults}
        />

        {!showResults ? (
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleParse} disabled={rawNotes.trim().length < 20}>
              Extract Action Items
            </Button>
          </div>
        ) : null}

        {isLoading && showResults && (
          <div className="space-y-3 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg" />
            ))}
          </div>
        )}

        {isError && showResults && (
          <div className="bg-[#DC2626]/5 border border-[#DC2626]/20 rounded-lg p-4">
            <p className="text-sm text-[#DC2626]">Failed to parse meeting notes. Please try again.</p>
          </div>
        )}

        {parseResult && showResults && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">
              Action Items ({parseResult.action_items.length})
            </h4>
            {parseResult.action_items.length === 0 ? (
              <p className="text-sm text-[#A8A29E]">No action items detected in these notes.</p>
            ) : (
              parseResult.action_items.map((item, i) => {
                const isDuplicate = existingItems.has(item.text.toLowerCase())
                return (
                  <div key={i} className="flex items-start gap-3 p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.owner === 'me' ? 'bg-[#EA580C]' : 'bg-[#3B82F6]'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9]">{item.text}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className={`text-xs font-medium ${item.owner === 'me' ? 'text-[#EA580C]' : 'text-[#3B82F6]'}`}>
                          {item.owner === 'me' ? 'Me' : 'Client'}
                        </span>
                        {item.due_date && (
                          <span className="text-xs text-[#A8A29E]">Due: {item.due_date}</span>
                        )}
                        {isDuplicate ? (
                          <span className="text-xs text-[#F59E0B]">Tracked</span>
                        ) : leadId ? (
                          <button
                            onClick={() => handleAddPromise(item)}
                            disabled={adding === item.text}
                            className="text-xs text-[#EA580C] hover:text-[#D24D0A] disabled:opacity-50 cursor-pointer"
                          >
                            {adding === item.text ? 'Adding...' : 'Track as Promise'}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
            <div className="flex justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={handleReset}>
                Parse Another
              </Button>
              <Button size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
