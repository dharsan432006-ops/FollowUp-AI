import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card } from '../ui/Card'
import { useDealInsights } from '../../hooks/usePriorityQueue'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useNavigate } from 'react-router-dom'
import type { DealInsight } from '../../lib/types'

const CORRELATION_META = {
  strong: { label: 'Strong correlation', color: 'bg-[#16A34A] text-white', icon: '🔗' },
  moderate: { label: 'Moderate correlation', color: 'bg-[#F59E0B] text-[#1C1917]', icon: '🔗' },
  weak: { label: 'Weak correlation', color: 'bg-[#A8A29E] text-[#1C1917]', icon: '⚡' },
  none: { label: 'Not significant', color: 'bg-[#292524] text-[#A8A29E]', icon: '⊘' },
}

function MiniSparkline({ data }: { data: Array<{ name: string; value: number; fill: string }> }) {
  return (
    <div className="h-20 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis type="category" dataKey="name" hide />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1C1917',
              border: '1px solid #292524',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#FAFAF9',
            }}
            formatter={(value) => [`${value}%`]}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={14}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function LeadLink({ id, name }: { id: string; name: string }) {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate(`/leads/${id}`)}
      className="text-xs underline underline-offset-2 decoration-dotted text-[#EA580C] hover:text-[#D97706] hover:decoration-solid transition-colors whitespace-nowrap"
    >
      {name}
    </button>
  )
}

function CorrelationBadge({ strength }: { strength: DealInsight['correlation_strength'] }) {
  const meta = CORRELATION_META[strength]
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${meta.color}`}>
      {meta.icon} {meta.label}
    </span>
  )
}

export function DealDNA() {
  const { data: insights, isLoading } = useDealInsights()

  const insightTypeConfig = useMemo(() => ({
    behavioral: { icon: '🧠', label: 'Behavioral Insight' },
    trend: { icon: '📈', label: 'Trend' },
    recommendation: { icon: '💡', label: 'Recommendation' },
  }), [])

  const cardVariants = useMemo(() => [
    { border: 'border-l-4 border-l-[#EA580C]', badgeBg: 'bg-[#EA580C]/10 text-[#EA580C]' },
    { border: 'border-l-4 border-l-[#16A34A]', badgeBg: 'bg-[#16A34A]/10 text-[#16A34A]' },
    { border: 'border-l-4 border-l-[#F59E0B]', badgeBg: 'bg-[#F59E0B]/10 text-[#F59E0B]' },
    { border: 'border-l-4 border-l-[#292524]', badgeBg: 'bg-[#292524]/10 text-[#A8A29E]' },
  ], [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Deal DNA</h1>
        <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-1">
          Multi-variable analysis of what drives deal outcomes across {insights?.[0]?.sample_size || 'all your'} leads
        </p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-5 animate-pulse">
              <div className="h-5 w-32 bg-[#E7E5E4] dark:bg-[#292524] rounded mb-3" />
              <div className="h-4 w-full bg-[#E7E5E4] dark:bg-[#292524] rounded mb-2" />
              <div className="h-4 w-3/4 bg-[#E7E5E4] dark:bg-[#292524] rounded mb-4" />
              <div className="h-20 bg-[#E7E5E4] dark:bg-[#292524] rounded" />
            </Card>
          ))}
        </div>
      ) : !insights || insights.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-[#78716C] dark:text-[#A8A29E]">Not enough data to generate insights yet. Add more leads to see patterns emerge.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {insights.map((insight, index) => {
            const typeInfo = insightTypeConfig[insight.insight_type]
            const variant = cardVariants[index % cardVariants.length]
            const isNotSignificant = insight.correlation_strength === 'none'
            const isTopCard = index === 0

            return (
              <motion.div
                key={insight.tested_variable + insight.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className={`p-5 h-full flex flex-col ${variant.border} ${isNotSignificant ? 'opacity-70' : ''}`}>
                  {/* Top row: type + sample size badge */}
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{typeInfo?.icon || '📊'}</span>
                      <span className="text-[10px] uppercase tracking-wider font-semibold text-[#78716C] dark:text-[#A8A29E]">
                        {typeInfo?.label || insight.insight_type}
                      </span>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${variant.badgeBg}`}>
                      Based on {insight.sample_size} leads
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-1.5">
                    {insight.title}
                  </h3>

                  {/* Correlation badge */}
                  <div className="mb-2">
                    <CorrelationBadge strength={insight.correlation_strength} />
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-3 leading-relaxed">
                    {insight.description}
                  </p>

                  {/* Chart */}
                  {insight.chart_data && insight.chart_data.length > 0 && (
                    <div className="mb-3">
                      <MiniSparkline data={insight.chart_data} />
                    </div>
                  )}

                  {/* Supporting leads */}
                  {insight.supporting_lead_ids.length > 0 && (
                    <div className="mb-2">
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">
                        Supporting leads
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {insight.supporting_lead_ids.map((lid, i) => (
                          <LeadLink key={lid} id={lid} name={insight.supporting_lead_names[i] || lid} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actionable section (prominent on top card) */}
                  {insight.actionable_lead_ids.length > 0 && (
                    <div className={`mt-auto pt-3 border-t border-[#E7E5E4] dark:border-[#292524] ${isTopCard ? 'bg-[#EA580C]/5 -mx-5 -mb-5 px-5 pb-5 rounded-b-lg border-t-[#EA580C]/20' : ''}`}>
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">
                        Actionable leads
                      </p>
                      {insight.actionable_message && (
                        <p className="text-xs font-medium text-[#EA580C] dark:text-[#FDBA74] mb-1.5">
                          {insight.actionable_message}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        {insight.actionable_lead_ids.map((lid, i) => (
                          <LeadLink key={lid} id={lid} name={insight.actionable_lead_names[i] || lid} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Correlation detail (expandable) */}
                  <details className="mt-2 group">
                    <summary className="text-[10px] text-[#A8A29E] cursor-pointer hover:text-[#78716C] select-none">
                      How this was tested
                    </summary>
                    <p className="text-[10px] text-[#A8A29E] mt-1 leading-relaxed">
                      {insight.correlation_detail}
                    </p>
                  </details>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
