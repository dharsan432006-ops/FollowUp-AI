import { PriorityQueue } from '../components/queue/PriorityQueue'
import { CrossChannelMergePanel } from '../components/queue/CrossChannelMergePanel'

export function QueuePage() {
  return (
    <div className="space-y-6">
      <PriorityQueue />
      <CrossChannelMergePanel />
    </div>
  )
}
