import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Skeleton } from '../ui/Skeleton'
import { useToast } from '../../store/useToast'
import { useState } from 'react'
import type { AutomationRule } from '../../lib/types'

export function AutomationPanel() {
  const { data: rules, isLoading } = useQuery({
    queryKey: ['automationRules'],
    queryFn: () => LemmaClient.getAutomationRules(),
  })
  const [showCreate, setShowCreate] = useState(false)
  const [ruleName, setRuleName] = useState('')
  const [triggerType, setTriggerType] = useState('inactivity')
  const [configStr, setConfigStr] = useState('{"days_threshold":7}')
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: () => LemmaClient.createAutomationRule(ruleName, triggerType, JSON.parse(configStr)),
    onSuccess: () => {
      addToast('Rule created', 'success')
      queryClient.invalidateQueries({ queryKey: ['automationRules'] })
      setShowCreate(false)
      setRuleName('')
    },
    onError: (e: any) => addToast(`Failed: ${e.message}`, 'error'),
  })

  const checkLostMutation = useMutation({
    mutationFn: () => LemmaClient.checkAutoLost(),
    onSuccess: (r: any) => {
      addToast(`Checked auto-lost: ${r?.updated || 0} leads updated`, 'info')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (e: any) => addToast(`Failed: ${e.message}`, 'error'),
  })

  if (isLoading) return <Skeleton className="h-32 w-full" />

  const ruleList: AutomationRule[] = rules || []

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Automation Rules</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => checkLostMutation.mutate()} disabled={checkLostMutation.isPending}>
            {checkLostMutation.isPending ? 'Checking...' : 'Run Auto-Lost'}
          </Button>
          <Button size="sm" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Cancel' : '+ New Rule'}
          </Button>
        </div>
      </div>

      {showCreate && (
        <div className="mb-4 p-3 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg space-y-3">
          <Input label="Rule Name" value={ruleName} onChange={(e) => setRuleName(e.target.value)} placeholder="e.g. Auto-lost after 30 days" />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">Trigger Type</label>
            <select
              value={triggerType}
              onChange={(e) => setTriggerType(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm"
            >
              <option value="inactivity">Inactivity</option>
              <option value="stage_change">Stage Change</option>
              <option value="sentiment_drop">Sentiment Drop</option>
            </select>
          </div>
          <Input label="Config (JSON)" value={configStr} onChange={(e) => setConfigStr(e.target.value)} />
          <div className="flex justify-end">
            <Button size="sm" onClick={() => createMutation.mutate()} disabled={!ruleName || createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Rule'}
            </Button>
          </div>
        </div>
      )}

      {ruleList.length === 0 ? (
        <p className="text-sm text-[#78716C]">No automation rules configured.</p>
      ) : (
        <div className="space-y-2">
          {ruleList.map((rule) => (
            <div key={rule.id} className="flex items-center justify-between p-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524]">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${rule.is_active ? 'bg-[#16A34A]' : 'bg-[#78716C]'}`} />
                <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{rule.name}</span>
                <span className="text-xs text-[#78716C]">({rule.trigger_type})</span>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${rule.is_active ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#78716C]/10 text-[#78716C]'}`}>
                {rule.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
