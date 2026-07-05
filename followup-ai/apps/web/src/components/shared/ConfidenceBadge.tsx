import type { ConfidenceInfo } from '../../lib/types'

interface ConfidenceBadgeProps {
  info: ConfidenceInfo
}

export function ConfidenceBadge({ info }: ConfidenceBadgeProps) {
  const color = info.confidence === 'high' ? 'text-[#16A34A]' : info.confidence === 'medium' ? 'text-[#F59E0B]' : 'text-[#78716C]'
  const bg = info.confidence === 'high' ? 'bg-[#16A34A]/10' : info.confidence === 'medium' ? 'bg-[#F59E0B]/10' : 'bg-[#78716C]/10'
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full ${bg} ${color} font-medium`} title={info.label}>
      <span className={`w-1 h-1 rounded-full ${color.replace('text-', 'bg-')}`} />
      {info.label}
    </span>
  )
}

export function dataConfidence(count: number): ConfidenceInfo {
  if (count >= 10) return { data_points: count, data_source: 'history', confidence: 'high', label: `Based on ${count} data points` }
  if (count >= 3) return { data_points: count, data_source: 'history', confidence: 'medium', label: `Based on ${count} data points` }
  return { data_points: count, data_source: 'limited', confidence: 'low', label: `Based on ${count} data point${count === 1 ? '' : 's'}` }
}
