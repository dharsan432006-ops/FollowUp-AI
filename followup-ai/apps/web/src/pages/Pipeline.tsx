import { useLeads } from '../hooks/useLeads'
import { KanbanBoard } from '../components/pipeline/KanbanBoard'
import { Skeleton } from '../components/ui/Skeleton'

export function Pipeline() {
  const { data: leads, isLoading } = useLeads()

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mb-6">Pipeline</h1>
      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-64 bg-[#F5F5F4] dark:bg-[#1C1917]/50 rounded-xl p-3">
              <Skeleton className="h-6 w-24 mb-3" />
              <div className="space-y-2">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <KanbanBoard leads={leads || []} />
      )}
    </div>
  )
}
