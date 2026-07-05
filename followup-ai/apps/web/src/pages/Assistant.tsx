import { useState } from 'react'
import { ChatPanel } from '../components/assistant/ChatPanel'
import { MeetingNotesParser } from '../components/assistant/MeetingNotesParser'
import { Button } from '../components/ui/Button'

export function Assistant() {
  const [meetingParserOpen, setMeetingParserOpen] = useState(false)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">AI Assistant</h1>
        <Button variant="secondary" size="sm" onClick={() => setMeetingParserOpen(true)}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Parse Meeting Notes
        </Button>
      </div>
      <ChatPanel />
      <MeetingNotesParser open={meetingParserOpen} onClose={() => setMeetingParserOpen(false)} />
    </div>
  )
}
