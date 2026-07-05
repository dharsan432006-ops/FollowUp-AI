import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import type { Lead } from '../../lib/types'
import { LemmaClient } from '../../lib/lemma-client'
import { useQueryClient } from '@tanstack/react-query'

interface WhatsAppParserProps {
  onParsed: (lead: Lead) => void
}

export function WhatsAppParser({ onParsed }: WhatsAppParserProps) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [parsing, setParsing] = useState(false)
  const [result, setResult] = useState<{ name: string; messageCount: number; score: number } | null>(null)
  const queryClient = useQueryClient()

  const handleParse = async () => {
    if (!text.trim()) return
    setParsing(true)
    setResult(null)
    try {
      const { lead, message_count } = await LemmaClient.ingestWhatsApp(text)
      setResult({ name: lead.name, messageCount: message_count, score: lead.priority_score || 0 })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      queryClient.invalidateQueries({ queryKey: ['priorityQueue'] })
      onParsed(lead)
    } catch (e: any) {
      setResult(null)
    } finally {
      setParsing(false)
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="secondary" className="text-sm">
        Paste WhatsApp Chat
      </Button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => { setOpen(false); setResult(null); setText('') }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-4 md:inset-auto md:top-[10%] md:left-1/2 md:-translate-x-1/2 md:w-[640px] bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-2xl shadow-2xl z-50 p-6 max-h-[80vh] overflow-y-auto"
            >
              <h2 className="text-lg font-bold text-[#1C1917] dark:text-[#FAFAF9] mb-1">Paste WhatsApp Export</h2>
              <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mb-4">
                Paste a raw WhatsApp conversation export. The system will parse, score, and add it to your priority queue.
              </p>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`7/1/26, 9:30 AM - Sarah: Hi, I'm interested in your service
7/1/26, 9:32 AM - You: Great! What can I help you with?
7/1/26, 9:35 AM - Sarah: Can you tell me about pricing?`}
                className="w-full h-44 bg-[#F5F5F4] dark:bg-[#292524] border border-[#E7E5E4] dark:border-[#292524] rounded-xl p-4 text-sm text-[#1C1917] dark:text-[#FAFAF9] placeholder:text-[#A8A29E] resize-none focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
              />

              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  <Button onClick={handleParse} disabled={!text.trim() || parsing}>
                    {parsing ? 'Parsing...' : 'Parse & Add to Queue'}
                  </Button>
                  <Button variant="secondary" onClick={() => { setOpen(false); setResult(null); setText('') }}>
                    Cancel
                  </Button>
                </div>
                <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">
                  {text.trim() ? `${text.split('\n').filter(l => l.trim()).length} lines` : ''}
                </span>
              </div>

              {parsing && (
                <div className="mt-4 flex items-center gap-3 text-sm text-[#EA580C]">
                  <div className="w-4 h-4 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin" />
                  Analyzing conversation...
                </div>
              )}

              <AnimatePresence>
                {result && !parsing && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4"
                  >
                    <Card className="p-4 border-[#16A34A]/20 bg-[#16A34A]/5">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg">✅</span>
                        <div>
                          <p className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">
                            Parsed: {result.name}
                          </p>
                          <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
                            {result.messageCount} messages · Score: {result.score}/100
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
