import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFollowUps } from '../hooks/useLeads'
import { usePromises } from '../hooks/usePromises'
import { Card } from '../components/ui/Card'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function Calendar() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const { data: followups } = useFollowUps()
  const { data: promises } = usePromises()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()

  const eventDays = new Map<number, Array<{ type: string; label: string; leadId: string }>>()

  followups?.forEach((f) => {
    const d = new Date(f.dueDate)
    if (d.getMonth() === month && d.getFullYear() === year) {
      const existing = eventDays.get(d.getDate()) || []
      existing.push({ type: 'followup', label: `${f.leadName}: ${f.reason.slice(0, 30)}`, leadId: f.leadId })
      eventDays.set(d.getDate(), existing)
    }
  })

  promises?.forEach((p) => {
    const d = new Date(p.dueDate)
    if (d.getMonth() === month && d.getFullYear() === year) {
      const existing = eventDays.get(d.getDate()) || []
      existing.push({ type: 'promise', label: `${p.content.slice(0, 30)}`, leadId: p.leadId })
      eventDays.set(d.getDate(), existing)
    }
  })

  const selectedEvents = selectedDay ? eventDays.get(selectedDay) || [] : []

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
    setSelectedDay(null)
  }

  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
    setSelectedDay(null)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mb-6">Calendar</h1>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-[#F5F5F4] dark:hover:bg-[#292524] text-[#78716C] cursor-pointer">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className="text-lg font-semibold text-[#1C1917] dark:text-[#FAFAF9]">{MONTHS[month]} {year}</h2>
            <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-[#F5F5F4] dark:hover:bg-[#292524] text-[#78716C] cursor-pointer">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {DAYS.map((d) => (
              <div key={d} className="text-center text-xs font-medium text-[#78716C] dark:text-[#A8A29E] py-2">{d}</div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
              const hasEvents = eventDays.has(day)
              const isSelected = day === selectedDay
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`relative p-2 text-sm rounded-lg transition-all cursor-pointer ${isToday ? 'bg-[#EA580C] text-white font-bold' : isSelected ? 'bg-[#EA580C]/10 text-[#EA580C] font-medium border border-[#EA580C]/30' : 'hover:bg-[#F5F5F4] dark:hover:bg-[#292524] text-[#1C1917] dark:text-[#FAFAF9]'}`}
                >
                  {day}
                  {hasEvents && (
                    <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isToday ? 'bg-white' : 'bg-[#EA580C]'}`} />
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-3">
            {selectedDay ? `${MONTHS[month]} ${selectedDay}` : 'Select a day'}
          </h3>
          {selectedEvents.length > 0 ? (
            <div className="space-y-2">
              {selectedEvents.map((evt, i) => (
                <Link
                  key={i}
                  to={`/leads/${evt.leadId}`}
                  className="block p-3 rounded-lg border border-[#E7E5E4] dark:border-[#292524] hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full ${evt.type === 'followup' ? 'bg-[#EA580C]' : 'bg-[#3B82F6]'}`} />
                    <span className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase">{evt.type}</span>
                  </div>
                  <p className="text-sm text-[#1C1917] dark:text-[#FAFAF9]">{evt.label}</p>
                </Link>
              ))}
            </div>
          ) : selectedDay ? (
            <p className="text-sm text-[#A8A29E]">No events on this day.</p>
          ) : (
            <p className="text-sm text-[#A8A29E]">Click a day to see follow-ups and promises due.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
