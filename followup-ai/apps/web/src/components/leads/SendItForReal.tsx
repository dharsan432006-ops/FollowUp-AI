import { useState } from 'react'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Input'
import { Card } from '../ui/Card'
import { useToast } from '../../store/useToast'
import { useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import type { Lead, Channel } from '../../lib/types'
import { MessageQualityScore } from './MessageQualityScore'
import { DuplicateMessageGuard } from './DuplicateMessageGuard'
import { PortfolioSuggestions } from './PortfolioSuggestions'

interface SendItForRealProps {
  lead: Lead
  draft?: string
  onSent?: () => void
}

export function SendItForReal({ lead, draft: initialDraft, onSent }: SendItForRealProps) {
  const [channel, setChannel] = useState<Channel>(lead.channel || 'whatsapp')
  const [message, setMessage] = useState(initialDraft || '')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const handleSend = async () => {
    if (!message.trim()) return
    setSending(true)
    try {
      if (channel === 'whatsapp') {
        const waNumber = lead.phone.replace(/[^0-9+]/g, '')
        const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`
        window.open(waLink, '_blank')
      }
      await LemmaClient.sendMessage(lead.id, message.trim())
      setSent(true)
      addToast(`Message sent via ${channel} to ${lead.name}`, 'success')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      queryClient.invalidateQueries({ queryKey: ['activities', lead.id] })
      queryClient.invalidateQueries({ queryKey: ['ghostScore', lead.id] })
      onSent?.()
    } catch (e: any) { addToast(`Failed to send: ${e.message}`, 'error') }
    finally { setSending(false) }
  }

  const getWaLink = () => {
    if (!lead.phone) return null
    const waNumber = lead.phone.replace(/[^0-9+]/g, '')
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`
  }

  const getMailToLink = () => {
    if (!lead.email) return null
    return `mailto:${lead.email}?subject=${encodeURIComponent(`Following up - ${lead.business || ''}`)}&body=${encodeURIComponent(message)}`
  }

  return (
    <Card className={`p-4 border-2 transition-colors ${sent ? 'border-[#16A34A]' : 'border-[#E7E5E4] dark:border-[#292524]'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Send It For Real</h3>
          {sent && <span className="text-xs px-2 py-0.5 rounded-full bg-[#16A34A]/10 text-[#16A34A] font-medium">Sent ✓</span>}
        </div>
        <div className="flex gap-1 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-0.5">
          {(['whatsapp', 'email', 'call'] as Channel[]).map(ch => (
            <button key={ch}
              onClick={() => setChannel(ch)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                channel === ch ? 'bg-white dark:bg-[#1C1917] text-[#EA580C] shadow-sm' : 'text-[#78716C] hover:text-[#1C1917]'
              }`}
            >
              {ch === 'whatsapp' ? 'WA' : ch === 'email' ? 'Email' : 'Call'}
            </button>
          ))}
        </div>
      </div>

      <Textarea value={message} onChange={(e) => setMessage(e.target.value)}
        className="min-h-[100px]" placeholder="Type your message..." disabled={sent} />

      <MessageQualityScore leadId={lead.id} message={message} />
      <DuplicateMessageGuard leadId={lead.id} message={message} />
      <PortfolioSuggestions leadId={lead.id} business={lead.business} onAttach={(url) => setMessage(prev => prev + `\n\nSee our work: ${url}`)} />

      <div className="flex items-center justify-between mt-3">
        <div className="flex gap-2">
          {channel === 'whatsapp' && getWaLink() && (
            <a href={getWaLink()!} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="secondary">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                Open WhatsApp
              </Button>
            </a>
          )}
          {channel === 'email' && getMailToLink() && (
            <a href={getMailToLink()!}>
              <Button size="sm" variant="secondary">Open Gmail</Button>
            </a>
          )}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(message)}>
            Copy
          </Button>
          <Button size="sm" onClick={handleSend} disabled={sending || sent || !message.trim()}>
            {sending ? 'Sending...' : sent ? 'Sent ✓' : `Send via ${channel === 'whatsapp' ? 'WhatsApp' : channel === 'email' ? 'Email' : 'Call'}`}
          </Button>
        </div>
      </div>
    </Card>
  )
}
