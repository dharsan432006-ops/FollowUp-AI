import { useLeads, useDashboardStats } from '../hooks/useLeads'
import { usePromises } from '../hooks/usePromises'
import { Card } from '../components/ui/Card'
import { STAGE_LABELS, STAGE_COLORS, SCORE_COLORS } from '../lib/types'
import type { LeadStage, LeadScore } from '../lib/types'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts'
import { WinLossChart } from '../components/analytics/WinLossChart'

const STAGE_COLORS_MAP: Record<LeadStage, string> = STAGE_COLORS
const SCORE_COLORS_MAP: Record<LeadScore, string> = SCORE_COLORS

const TOOLTIP_STYLE = { background: '#fff', border: '1px solid #E7E5E4', borderRadius: 8, fontSize: 13 }

export function Analytics() {
  const { data: leads } = useLeads()
  const { data: stats } = useDashboardStats()
  const { data: promises } = usePromises()

  const totalLeads = leads?.length || 0
  const activeLeads = leads?.filter((l) => l.stage !== 'won' && l.stage !== 'lost') || []
  const wonLeads = leads?.filter((l) => l.stage === 'won') || []
  const lostLeads = leads?.filter((l) => l.stage === 'lost') || []
  const overduePromises = promises?.filter((p) => p.status === 'overdue') || []

  const stageData = (['new', 'contacted', 'interested', 'negotiating', 'won', 'lost'] as LeadStage[]).map((s) => ({
    name: STAGE_LABELS[s],
    value: leads?.filter((l) => l.stage === s).length || 0,
    fill: STAGE_COLORS_MAP[s],
  }))

  const scoreData = (['hot', 'warm', 'cold'] as LeadScore[]).map((s) => ({
    name: s.charAt(0).toUpperCase() + s.slice(1),
    value: leads?.filter((l) => l.score === s).length || 0,
    fill: SCORE_COLORS_MAP[s],
  }))

  const sourceData = leads
    ? Object.entries(
        leads.reduce<Record<string, number>>((acc, l) => {
          acc[l.source] = (acc[l.source] || 0) + 1
          return acc
        }, {})
      )
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
    : []

  const sourceConversionData = sourceData.map((src) => {
    const srcLeads = leads?.filter((l) => l.source === src.name) || []
    const won = srcLeads.filter((l) => l.stage === 'won').length
    return { name: src.name, leads: srcLeads.length, won, rate: srcLeads.length > 0 ? Math.round((won / srcLeads.length) * 100) : 0 }
  })

  const sourceColors = ['#EA580C', '#16A34A', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899']

  const monthlyLeads = leads
    ? leads.reduce<Record<string, { total: number; won: number }>>((acc, l) => {
        const m = l.createdAt ? new Date(l.createdAt).toLocaleString('default', { month: 'short' }) : 'N/A'
        if (!acc[m]) acc[m] = { total: 0, won: 0 }
        acc[m].total++
        if (l.stage === 'won') acc[m].won++
        return acc
      }, {})
    : {}
  const conversionData = Object.entries(monthlyLeads).map(([month, d]) => ({
    month,
    rate: d.total > 0 ? Math.round((d.won / d.total) * 100) : 0,
    leads: d.total,
  })).sort((a, b) => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    return months.indexOf(a.month) - months.indexOf(b.month)
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mb-6">Analytics</h1>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Total Leads</p>
          <p className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mt-1">{totalLeads}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Active Deals</p>
          <p className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mt-1">{activeLeads.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Win Rate</p>
          <p className="text-2xl font-bold text-[#16A34A] mt-1">{stats?.winRate || 0}%</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Avg. Time to Close</p>
          <p className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mt-1">{stats?.avgTimeToClose || '—'} <span className="text-sm font-normal text-[#78716C]">days</span></p>
        </Card>
      </div>

      {/* Secondary KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Won</p>
          <p className="text-2xl font-bold text-[#16A34A] mt-1">{wonLeads.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Lost</p>
          <p className="text-2xl font-bold text-[#DC2626] mt-1">{lostLeads.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Overdue Promises</p>
          <p className={`text-2xl font-bold mt-1 ${overduePromises.length > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}`}>{overduePromises.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">Hot Leads</p>
          <p className="text-2xl font-bold text-[#EA580C] mt-1">{stats?.hotLeads || 0}</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Pipeline funnel */}
        <Card className="p-5">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Pipeline Funnel</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stageData} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
              <XAxis type="number" tick={{ fill: '#78716C', fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#78716C', fontSize: 12 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {stageData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Score distribution */}
        <Card className="p-5">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Lead Score Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={scoreData}
                cx="50%" cy="50%"
                outerRadius={90}
                dataKey="value"
                label={(entry: any) => `${entry.name} (${entry.value})`}
                labelLine={false}
              >
                {scoreData.map((_, i) => (
                  <Cell key={i} fill={scoreData[i].fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Leads by source */}
        <Card className="p-5">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Leads by Source</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={sourceData}
                cx="50%" cy="50%"
                outerRadius={90}
                dataKey="value"
                label={(entry: any) => `${entry.name} (${entry.value})`}
                labelLine={false}
              >
                {sourceData.map((_, i) => (
                  <Cell key={i} fill={sourceColors[i % sourceColors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Source conversion rates */}
        <Card className="p-5">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Source Win Rate</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={sourceConversionData} margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
              <XAxis dataKey="name" tick={{ fill: '#78716C', fontSize: 12 }} />
              <YAxis tick={{ fill: '#78716C', fontSize: 12 }} unit="%" domain={[0, 100]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value: any) => [`${value}%`, 'Win Rate']} />
              <Bar dataKey="rate" radius={[4, 4, 0, 0]} fill="#16A34A" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Win/Loss breakdown */}
        <WinLossChart />

        {/* Conversion rate over time */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Conversion Rate Over Time</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={conversionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
              <XAxis dataKey="month" tick={{ fill: '#78716C', fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fill: '#78716C', fontSize: 12 }} unit="%" />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#78716C', fontSize: 12 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="rate" stroke="#EA580C" strokeWidth={3} dot={{ fill: '#EA580C', strokeWidth: 2, r: 5 }} name="Conversion Rate" />
              <Line yAxisId="right" type="monotone" dataKey="leads" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }} name="New Leads" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}
