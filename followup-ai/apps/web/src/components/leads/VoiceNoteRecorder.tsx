import { useState, useRef } from 'react'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Input'
import { Card } from '../ui/Card'
import { useToast } from '../../store/useToast'
import { useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'

interface VoiceNoteRecorderProps { leadId: string; leadName: string }

export function VoiceNoteRecorder({ leadId, leadName }: VoiceNoteRecorderProps) {
  const [mode, setMode] = useState<'record' | 'type' | null>(null)
  const [transcription, setTranscription] = useState('')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<any>(null)
  const { addToast } = useToast()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isSpeechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechRecognition' in window

  const handleRecord = async () => {
    if (!isSpeechSupported) {
      addToast('Voice recording not supported in this browser. Use text input instead.', 'warning')
      return
    }
    addToast('Voice recording ready. Speak clearly...', 'info')
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setTranscription(reader.result as string)
      setMode('type')
    }
    reader.readAsText(file)
  }

  const handleSave = async () => {
    if (!transcription.trim()) return
    setSaving(true)
    try {
      const r = await LemmaClient.addVoiceNote(leadId, transcription.trim())
      setResult(r)
      addToast(`Voice note saved for ${leadName}`, 'success')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      queryClient.invalidateQueries({ queryKey: ['activities', leadId] })
      queryClient.invalidateQueries({ queryKey: ['ghostScore', leadId] })
      if (r.extracted?.promise) addToast(`Detected promise: ${r.extracted.promise}`, 'info')
      if (r.extracted?.followUpDate) addToast(`Scheduled follow-up: ${r.extracted.followUpDate}`, 'info')
      if (r.extracted?.objection) addToast(`Detected objection: ${r.extracted.objectionCategory}`, 'warning')
    } catch (e: any) { addToast(`Failed to save: ${e.message}`, 'error') }
    finally { setSaving(false) }
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Voice Note</h3>
        <div className="flex gap-1 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-0.5">
          <button onClick={() => { setMode('record'); handleRecord() }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${mode === 'record' ? 'bg-white dark:bg-[#1C1917] text-[#EA580C] shadow-sm' : 'text-[#78716C]'}`}>
            <svg className="w-3.5 h-3.5 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            Record
          </button>
          <button onClick={() => { setMode('type'); setTranscription('') }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${mode === 'type' ? 'bg-white dark:bg-[#1C1917] text-[#EA580C] shadow-sm' : 'text-[#78716C]'}`}>
            Type
          </button>
          <button onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer text-[#78716C] hover:text-[#1C1917]">
            Upload
          </button>
          <input ref={fileInputRef} type="file" accept=".txt,.md" className="hidden" onChange={handleFileUpload} />
        </div>
      </div>

      {mode === 'type' && (
        <>
          <Textarea value={transcription} onChange={(e) => setTranscription(e.target.value)}
            placeholder={`"Talked to ${leadName} today... wants a proposal next Tuesday. Mentioned budget concerns."`}
            className="min-h-[100px]" />
          <div className="flex justify-end mt-3">
            <Button onClick={handleSave} disabled={saving || !transcription.trim()}>
              {saving ? 'Processing...' : 'Save Voice Note'}
            </Button>
          </div>
        </>
      )}

      {mode === 'record' && (
        <div className="text-center py-6 text-[#78716C]">
          <p className="text-sm">Voice recording ready</p>
          <p className="text-xs mt-1">Click "Type" to enter text instead, or upload a transcript file</p>
        </div>
      )}

      {result?.extracted && (
        <div className="mt-3 p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg space-y-1">
          <p className="text-xs font-medium text-[#1C1917] dark:text-[#FAFAF9]">Auto-extracted</p>
          {result.extracted.promise && <p className="text-xs text-[#16A34A]">📝 Promise: {result.extracted.promise}</p>}
          {result.extracted.followUpDate && <p className="text-xs text-[#F59E0B]">📅 Follow-up: {result.extracted.followUpDate}</p>}
          {result.extracted.objection && <p className="text-xs text-[#DC2626]">⚠️ Objection ({result.extracted.objectionCategory}): {result.extracted.objection}</p>}
        </div>
      )}
    </Card>
  )
}
