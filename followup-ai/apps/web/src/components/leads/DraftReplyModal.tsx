import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { useLead } from '../../hooks/useLeads'
import { useActivities } from '../../hooks/useActivities'
import { useNextAction, useDraftReply } from '../../hooks/useAI'
import { LemmaClient } from '../../lib/lemma-client'
import { useToast } from '../../store/useToast'
import { useQueryClient } from '@tanstack/react-query'

interface DraftReplyModalProps {
  open: boolean
  onClose: () => void
  leadName: string
  leadId?: string
}

export function DraftReplyModal({ open, onClose, leadName, leadId }: DraftReplyModalProps) {
  const { data: lead } = useLead(leadId || '')
  const { data: activities } = useActivities(leadId || '')
  const { data: nextAction } = useNextAction(lead || null, activities || [], [])
  const { data: aiDraft, isLoading } = useDraftReply(
    lead || null,
    activities || [],
    nextAction?.next_action || '',
    open && !!leadId,
  )
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const draftText = text || aiDraft?.draft || ''

  const handleCopy = () => {
    navigator.clipboard.writeText(draftText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    addToast('Copied to clipboard', 'success')
  }

  const handleMarkSent = async () => {
    if (!leadId || !draftText.trim()) return
    setSending(true)
    try {
      await LemmaClient.sendMessage(leadId, draftText.trim())
      setSent(true)
      addToast(`Message sent to ${leadName}`, 'success')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      queryClient.invalidateQueries({ queryKey: ['activities', leadId] })
      setTimeout(() => { onClose(); setSent(false); setText('') }, 800)
    } catch (e: any) {
      addToast(`Failed to send: ${e.message}`, 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Draft Reply to ${leadName}`}>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-[#78716C] dark:text-[#A8A29E] bg-[#F5F5F4] dark:bg-[#292524] rounded-lg px-3 py-2">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>AI-generated draft based on conversation history. Edit as needed.</span>
        </div>
        {isLoading ? (
          <div className="space-y-2 animate-pulse p-4">
            <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-full" />
            <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-full" />
            <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-3/4" />
            <div className="h-3 bg-[#E7E5E4] dark:bg-[#292524] rounded w-1/2" />
          </div>
        ) : (
          <Textarea
            value={draftText}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[200px]"
          />
        )}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          <Button onClick={handleMarkSent} disabled={sending || sent || !draftText.trim()}>
            {sending ? 'Sending...' : sent ? 'Sent! ✓' : 'Mark as Sent'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
