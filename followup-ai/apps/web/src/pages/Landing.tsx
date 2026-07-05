import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useTheme } from '../store/useTheme'

const steps = [
  {
    icon: 'M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3',
    title: 'Paste any conversation',
    desc: 'Import from email, LinkedIn, or type in your notes.',
  },
  {
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
    title: 'AI extracts insights',
    desc: 'Our AI reads every interaction and extracts promises, intent, and next steps.',
  },
  {
    icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    title: 'Know who to follow up with',
    desc: 'Get daily prioritized reminders so you never drop a ball.',
  },
]

export function Landing() {
  const { setTheme } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    setTheme('light')
  }, [setTheme])

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <span className="text-xl font-bold text-[#EA580C]">FollowUp AI</span>
        <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>Go to App</Button>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-20 pb-16 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C]/10 text-[#EA580C] text-xs font-medium mb-6">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          AI-Powered CRM
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-[#1C1917] leading-tight mb-4">
          The CRM that remembers<br />what you <span className="text-[#EA580C]">promised</span>
        </h1>
        <p className="text-lg text-[#78716C] max-w-2xl mx-auto mb-8">
          Never lose a deal to forgetfulness. FollowUp AI automatically tracks every conversation, extracts promises, and tells you exactly who to follow up with — so you can focus on closing.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button size="lg" onClick={() => navigate('/dashboard')}>
            Get Started Free
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/dashboard')}>Watch Demo</Button>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center text-[#1C1917] mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <div key={i} className="text-center">
              <div className="w-14 h-14 rounded-xl bg-[#EA580C]/10 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-[#EA580C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={step.icon} />
                </svg>
              </div>
              <div className="w-8 h-0.5 bg-[#EA580C]/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[#1C1917] mb-2">{step.title}</h3>
              <p className="text-sm text-[#78716C]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E7E5E4] px-6 py-8 text-center text-sm text-[#A8A29E]">
        &copy; {new Date().getFullYear()} FollowUp AI. Built for solo operators and small teams.
      </footer>
    </div>
  )
}
