import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useGhostedLeads } from '../../hooks/useLeads'

export function GhostedLeadsWidget() {
  const { data: leads, isLoading } = useGhostedLeads()

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Ghosted Leads</h2>
        <span className="text-xs text-[#DC2626] font-medium bg-[#DC2626]/5 px-2 py-1 rounded-full">
          {leads?.length || 0} need attention
        </span>
      </div>
      <div className="space-y-2">
        {(isLoading ? Array.from({ length: 2 }) : leads)?.map((item: any, i: number) => {
          if (isLoading) {
            return (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            )
          }
          const daysSince = Math.floor((Date.now() - new Date(item.lastContact).getTime()) / 86400000)
          return (
            <Link key={item.id} to={`/leads/${item.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors duration-150">
              <div className="w-8 h-8 rounded-full bg-[#F5F5F4] dark:bg-[#292524] flex items-center justify-center text-sm font-medium text-[#78716C]">
                {item.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] truncate">{item.name}</p>
                <p className="text-xs text-[#DC2626]">{daysSince} days since last contact</p>
              </div>
            </Link>
          )
        })}
      </div>
    </Card>
  )
}
