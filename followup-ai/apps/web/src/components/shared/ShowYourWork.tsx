import { useState } from 'react'

interface ShowYourWorkProps {
  prompt?: string
  reasoning?: string
  children: React.ReactNode
}

export function ShowYourWork({ prompt, reasoning, children }: ShowYourWorkProps) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative group">
      {children}
      <button
        onClick={() => setShow(!show)}
        className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-[#F5F5F4] dark:bg-[#292524] text-[#78716C] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:text-[#EA580C]"
        title="Show AI reasoning"
      >
        ⚙ Show work
      </button>
      {show && (prompt || reasoning) && (
        <div className="mt-2 p-3 rounded-xl bg-[#1C1917] dark:bg-[#292524] text-xs font-mono text-[#A8A29E] space-y-2">
          {prompt && (
            <div>
              <span className="text-[#EA580C] font-semibold text-[10px] uppercase tracking-wider">Prompt</span>
              <pre className="mt-1 whitespace-pre-wrap">{prompt}</pre>
            </div>
          )}
          {reasoning && (
            <div>
              <span className="text-[#EA580C] font-semibold text-[10px] uppercase tracking-wider">Reasoning</span>
              <pre className="mt-1 whitespace-pre-wrap">{reasoning}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
