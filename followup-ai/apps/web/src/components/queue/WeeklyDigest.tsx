import { motion } from 'framer-motion'
import { Card } from '../ui/Card'
import { useWeeklyDigest } from '../../hooks/usePriorityQueue'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from 'recharts'

export function WeeklyDigest() {
  const { data: digest, isLoading } = useWeeklyDigest()

  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Weekly Digest</h1>
          <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-1">Loading your weekly discipline report...</p>
        </div>
        <Card className="p-8 animate-pulse">
          <div className="h-8 w-48 bg-[#E7E5E4] dark:bg-[#292524] rounded mb-4" />
          <div className="h-32 bg-[#E7E5E4] dark:bg-[#292524] rounded" />
        </Card>
      </div>
    )
  }

  const weekLabel = digest?.week_start
    ? new Date(digest.week_start + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : 'This week'

  const followedUp = digest?.followed_up || 0
  const totalPriority = digest?.total_priority || 0
  const pct = totalPriority > 0 ? Math.round((followedUp / totalPriority) * 100) : 0
  const missed = totalPriority - followedUp

  const chartData = [
    { name: 'Followed up', value: followedUp, fill: '#16A34A' },
    { name: 'Missed', value: Math.max(0, missed), fill: '#DC2626' },
  ]

  const getGrade = (pct: number) => {
    if (pct >= 90) return { grade: 'A', color: 'text-[#16A34A]' }
    if (pct >= 75) return { grade: 'B', color: 'text-[#F59E0B]' }
    if (pct >= 50) return { grade: 'C', color: 'text-[#EA580C]' }
    return { grade: 'D', color: 'text-[#DC2626]' }
  }

  const grade = getGrade(pct)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Weekly Discipline Digest</h1>
        <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-1">
          Week of {weekLabel}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="p-6 text-center">
            <p className={`text-4xl font-bold ${grade.color}`}>{grade.grade}</p>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">Discipline Grade</p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 text-center">
            <p className="text-4xl font-bold text-[#EA580C]">{followedUp}/{totalPriority}</p>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">Top-priority followed up</p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="p-6 text-center">
            <p className="text-4xl font-bold text-[#78716C]">{Math.max(0, missed)}</p>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">Missed follow-ups</p>
          </Card>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Follow-up Completion</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <XAxis type="number" domain={[0, totalPriority]} hide />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#78716C' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={28}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                  <LabelList dataKey="value" position="right" style={{ fontSize: 13, fontWeight: 600, fill: '#FAFAF9' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-2">Summary</h2>
          <div className="space-y-3 text-sm text-[#78716C] dark:text-[#A8A29E]">
            <p>
              You followed up with <strong className="text-[#1C1917] dark:text-[#FAFAF9]">{followedUp}</strong> out of{' '}
              <strong className="text-[#1C1917] dark:text-[#FAFAF9]">{totalPriority}</strong> top-priority leads this week —
              that's <strong className={grade.color}>{pct}%</strong> coverage.
            </p>
            {missed > 0 && (
              <p>
                <strong className="text-[#DC2626]">{missed} leads</strong> in your priority queue didn't get a follow-up.
                These are slipping through the cracks.
              </p>
            )}
            {pct >= 90 && (
              <p className="text-[#16A34A]">
                Excellent discipline! You're consistently following up with top-priority leads.
              </p>
            )}
            {pct >= 75 && pct < 90 && (
              <p className="text-[#F59E0B]">
                Good effort, but room to improve. Can you prioritize the remaining {missed} leads?
              </p>
            )}
            {pct < 75 && (
              <p className="text-[#DC2626]">
                You're missing too many follow-ups. Focus on your highest-scored leads first.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
