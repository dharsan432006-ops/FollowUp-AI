import { useQuery } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'

interface PortfolioSuggestionsProps {
  leadId: string
  business: string
  onAttach: (url: string) => void
}

export function PortfolioSuggestions({ leadId, business, onAttach }: PortfolioSuggestionsProps) {
  const { data } = useQuery({
    queryKey: ['portfolioSuggestions', leadId],
    queryFn: () => LemmaClient.getPortfolioSuggestions(leadId),
    enabled: !!leadId,
  })

  if (!data || data.items.length === 0) return null

  return (
    <div className="mt-2 space-y-1">
      <p className="text-[10px] font-medium text-[#78716C] uppercase tracking-wider">
        📎 Portfolio for {business}
      </p>
      <div className="space-y-1">
        {data.items.map((item) => (
          <button
            key={item.id}
            onClick={() => onAttach(item.url)}
            className="w-full text-left p-2 rounded-lg bg-[#F5F5F4] dark:bg-[#292524] hover:bg-[#EA580C]/5 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1C1917] dark:text-[#FAFAF9] group-hover:text-[#EA580C]">{item.title}</span>
              <span className="text-[10px] text-[#EA580C] opacity-0 group-hover:opacity-100">Attach →</span>
            </div>
            <p className="text-[10px] text-[#78716C]">Match: {item.match_reason} · {item.category}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
