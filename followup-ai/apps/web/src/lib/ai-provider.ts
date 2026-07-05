type ProviderType = 'openai' | 'anthropic' | 'mock'

interface ProviderConfig {
  type: ProviderType
  apiKey?: string
  model?: string
}

function getConfig(): ProviderConfig {
  const apiKey = import.meta.env.VITE_LLM_API_KEY || ''
  const provider = (import.meta.env.VITE_LLM_PROVIDER || 'mock') as ProviderType
  const model = import.meta.env.VITE_LLM_MODEL || 'claude-sonnet-4-20250514'
  if (!apiKey || provider === 'mock') return { type: 'mock' }
  return { type: provider, apiKey, model }
}

export async function callLLM(
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const config = getConfig()
  if (config.type === 'mock') {
    return JSON.stringify(mockResponse(systemPrompt, userPrompt))
  }
  if (config.type === 'anthropic') {
    return callAnthropic(systemPrompt, userPrompt, config)
  }
  return callOpenAI(systemPrompt, userPrompt, config)
}

function mockResponse(systemPrompt: string, userPrompt: string): any {
  const lower = (systemPrompt + ' ' + userPrompt).toLowerCase()

  if (lower.includes('summarize') || lower.includes('summary')) {
    return {
      summary: 'Lead is in active conversation with positive engagement. They have shown interest and asked specific questions about the product/service.',
      sentiment: 'positive',
      stage_suggestion: 'interested',
    }
  }
  if (lower.includes('extract') || lower.includes('commitment') || lower.includes('promise')) {
    return {
      promises: [
        { made_by: 'me', text: 'Send requested information', due_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0] },
        { made_by: 'them', text: 'Review the proposal', due_date: null },
      ],
    }
  }
  if (lower.includes('next_action') || lower.includes('next action') || lower.includes('recommend')) {
    return {
      next_action: 'Send the information you promised and follow up on their specific questions',
      urgency: 'high',
      reason: 'Lead has shown active interest and is waiting for your response',
    }
  }
  if (lower.includes('draft') || lower.includes('reply')) {
    return {
      draft: 'Hi there, following up on our conversation. I have the information you requested ready — happy to go over it whenever you have a moment. Let me know what works best!',
    }
  }
  if (lower.includes('score') || lower.includes('hot') || lower.includes('warm') || lower.includes('cold')) {
    return {
      score_value: 65,
      score_label: 'warm',
      reason: 'Recent engagement with moderate sentiment',
    }
  }
  if (lower.includes('rank') || lower.includes('priority')) {
    const lines = userPrompt.split('\n').filter(l => l.includes('|'))
    return {
      ranked_leads: lines.slice(0, 5).map((line, i) => {
        const parts = line.split('|')
        return {
          lead_id: parts[0] || `l${i}`,
          lead_name: parts[1] || `Lead ${i}`,
          reason: i === 0 ? 'Overdue promise — immediate follow-up needed' : i <= 2 ? 'No reply in several days — re-engage' : 'Regular check-in recommended',
          priority: i === 0 ? 'high' : i <= 2 ? 'medium' : 'low',
        }
      }),
    }
  }
  if (lower.includes('meeting') || lower.includes('action items') || lower.includes('action_items')) {
    const lines = userPrompt.split('\n').filter(l => l.trim().length > 20)
    return {
      action_items: lines.slice(0, 3).map(l => ({
        text: l.length > 80 ? l.substring(0, 80) + '...' : l,
        owner: l.toLowerCase().includes('send') || l.toLowerCase().includes('prepare') ? 'me' : 'them',
        due_date: null,
      })),
    }
  }
  if (lower.includes('classify') || lower.includes('intent')) {
    const msg = userPrompt.toLowerCase()
    if (msg.includes('price') || msg.includes('cost')) return { intent: 'pricing_question' }
    if (msg.includes('interest') || msg.includes('yes') || msg.includes('great')) return { intent: 'interested' }
    return { intent: 'neutral' }
  }
  if (lower.includes('assistant') || lower.includes('chat')) {
    const q = userPrompt.toLowerCase()
    if (q.includes('follow up') || q.includes('today')) {
      return {
        response: 'Based on your pipeline, here are the leads that need attention today:\n\n🔴 **Priority leads** with overdue promises or no reply in 7+ days\n🟡 **Warm leads** that need a check-in\n\nCheck your Priority Queue page for the detailed ranking with reasons.',
        leadReferences: [],
      }
    }
    if (q.includes('ghost') || q.includes('silent')) {
      return {
        response: 'Ghosted leads are those with no activity in 7+ days. Your dashboard shows them in the Ghosted Leads widget. These need re-engagement messages to bring them back.',
        leadReferences: [],
      }
    }
    return {
      response: 'I can help you manage your pipeline. Try asking:\n- "Who should I follow up with today?"\n- "Show me ghosted leads"\n- "What promises are overdue?"\n- "Tell me about [lead name]"',
      leadReferences: [],
    }
  }
  return { response: 'I understand your request. Let me analyze the data and provide insights.' }
}

async function callAnthropic(
  system: string,
  user: string,
  config: ProviderConfig,
): Promise<string> {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.model || 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  })
  if (!resp.ok) {
    const err = await resp.text()
    throw new Error(`Anthropic API error: ${resp.status} ${err}`)
  }
  const data = await resp.json()
  return data.content?.[0]?.text || ''
}

async function callOpenAI(
  system: string,
  user: string,
  config: ProviderConfig,
): Promise<string> {
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model || 'gpt-4o',
      max_tokens: 2000,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  })
  if (!resp.ok) {
    const err = await resp.text()
    throw new Error(`OpenAI API error: ${resp.status} ${err}`)
  }
  const data = await resp.json()
  return data.choices?.[0]?.message?.content || ''
}

export function buildConversationHistory(activities: any[], limit = 20): string {
  const recent = activities.slice(-limit)
  return recent
    .map((a) => {
      const date = a.createdAt ? new Date(a.createdAt).toLocaleDateString() : ''
      const actor = a.actor || 'Unknown'
      return `[${date}] ${actor}: ${a.content}`
    })
    .join('\n')
}

export function parseJSON<T>(raw: string): T | null {
  const jsonMatch = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
  if (!jsonMatch) return null
  try {
    return JSON.parse(jsonMatch[0]) as T
  } catch {
    return null
  }
}
