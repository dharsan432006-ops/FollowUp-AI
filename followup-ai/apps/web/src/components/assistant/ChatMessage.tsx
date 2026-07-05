import { Link } from 'react-router-dom'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  leadReferences?: Array<{ name: string; id: string }>
}

export function ChatMessage({ role, content, timestamp, leadReferences }: ChatMessageProps) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isUser ? 'bg-[#EA580C] text-white' : 'bg-[#F5F5F4] dark:bg-[#292524] text-[#78716C]'}`}>
        {isUser ? 'You' : 'AI'}
      </div>
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`rounded-xl px-4 py-2.5 text-sm leading-relaxed ${isUser ? 'bg-[#EA580C] text-white' : 'bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] text-[#1C1917] dark:text-[#FAFAF9]'}`}>
          <p>{content}</p>
          {leadReferences && leadReferences.length > 0 && (
            <div className={`mt-2 pt-2 border-t flex flex-wrap gap-1.5 ${isUser ? 'border-white/20' : 'border-[#E7E5E4] dark:border-[#292524]'}`}>
              {leadReferences.map((ref) => (
                <Link
                  key={ref.id}
                  to={`/leads/${ref.id}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#EA580C]/10 text-[#EA580C] hover:bg-[#EA580C]/20 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  {ref.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        <span className="text-xs text-[#A8A29E] mt-1 px-1">{new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  )
}
