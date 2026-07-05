import type { ReactNode } from 'react'
import { Card } from './Card'

interface StatCardProps {
  icon: ReactNode
  label: string
  value: string | number
  trend?: { value: string; positive: boolean }
}

export function StatCard({ icon, label, value, trend }: StatCardProps) {
  return (
    <Card className="p-4 flex items-start gap-3">
      <div className="w-10 h-10 rounded-lg bg-[#F5F5F4] dark:bg-[#292524] flex items-center justify-center text-[#EA580C] shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mt-0.5">{value}</p>
        {trend && (
          <p className={`text-xs mt-1 ${trend.positive ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
            {trend.value}
          </p>
        )}
      </div>
    </Card>
  )
}
