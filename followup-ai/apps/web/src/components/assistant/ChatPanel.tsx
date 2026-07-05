import { useState, useRef, useEffect } from 'react'
import { ChatMessage } from './ChatMessage'
import { Button } from '../ui/Button'
import { useLeads } from '../../hooks/useLeads'
import { usePromises } from '../../hooks/usePromises'
import { chatWithAssistant } from '../../lib/ai-service'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  leadReferences?: Array<{ name: string; id: string }>
}

const suggestions = [
  'Who should I follow up with today?',
  'Show me ghosted leads',
  'What promises are due?',
  'Which deals are stuck in negotiating?',
  'Summarize my hot leads',
]

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      content: "Hi! I'm your AI sales assistant. I can help you prioritize leads, find ghosted contacts, and keep track of promises. What would you like to know?",
      timestamp: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { data: leads } = useLeads()
  const { data: promises } = usePromises()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || !leads || loading) return
    const text = input.trim()

    const userMsg: Message = {
      id: `m${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const convHistory = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }))
      const result = await chatWithAssistant(text, leads, promises || [], convHistory)

      const aiMsg: Message = {
        id: `m${Date.now() + 1}`,
        role: 'assistant',
        content: result.response,
        timestamp: new Date().toISOString(),
        leadReferences: result.leadReferences,
      }
      setMessages((prev) => [...prev, aiMsg])
    } catch {
      const errMsg: Message = {
        id: `m${Date.now() + 1}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errMsg])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-xl">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} role={msg.role} content={msg.content} timestamp={msg.timestamp} leadReferences={msg.leadReferences} />
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-[#78716C] dark:text-[#A8A29E] animate-pulse">
            <div className="w-2 h-2 rounded-full bg-[#EA580C]" />
            Thinking...
          </div>
        )}
        {messages.length === 1 && (
          <div className="mt-6">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider mb-3">Suggested questions</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="px-3 py-2 text-sm rounded-lg border border-[#E7E5E4] dark:border-[#292524] text-[#78716C] dark:text-[#A8A29E] hover:border-[#EA580C]/30 hover:text-[#EA580C] transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-[#E7E5E4] dark:border-[#292524] p-4">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about your leads..."
            className="flex-1 px-4 py-2.5 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-[#FAFAF9] dark:bg-[#0C0A09] text-sm text-[#1C1917] dark:text-[#FAFAF9] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30 focus:border-[#EA580C] transition-all"
          />
          <Button onClick={handleSend} disabled={!input.trim() || loading} className="!px-4">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </Button>
        </div>
      </div>
    </div>
  )
}
