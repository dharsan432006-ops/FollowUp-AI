import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useConversations } from '../../hooks/useLeads'

export function RecentConversations() {
  const { data: conversations, isLoading } = useConversations()

  const platforms: Record<string, string> = {
    LinkedIn: 'in',
    Email: '@',
  }

  return (
    <Card className="p-5">
      <h2 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Recent Conversations</h2>

      <div className="space-y-3">
        {(isLoading ? Array.from({ length: 2 }) : conversations)?.map((item: any, i: number) => {
          if (isLoading) {
            return (
              <div key={i} className="p-3 rounded-lg border border-[#E7E5E4] dark:border-[#292524]">
                <div className="flex items-center gap-2 mb-2">
                  <Skeleton className="w-5 h-5 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-3 w-full mb-1" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            )
          }
          const lastMsg = item.messages?.[item.messages?.length - 1]
          return (
            <div key={item.id} className="p-3 rounded-lg border border-[#E7E5E4] dark:border-[#292524] hover:bg-[#F5F5F4] dark:hover:bg-[#292524] transition-colors duration-150 cursor-pointer">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-5 h-5 rounded-full bg-[#F5F5F4] dark:bg-[#292524] flex items-center justify-center text-xs font-medium text-[#78716C]">
                  {platforms[item.platform] || '?'}
                </span>
                <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] capitalize">{item.platform}</span>
                <span className="text-xs text-[#A8A29E] ml-auto">{new Date(item.date).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-[#78716C] dark:text-[#A8A29E] line-clamp-2">
                {lastMsg ? <><span className="font-medium capitalize">{lastMsg.role}:</span> {lastMsg.content}</> : <span className="italic">No messages yet</span>}
              </p>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
