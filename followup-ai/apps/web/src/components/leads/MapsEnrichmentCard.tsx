import { useState } from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useToast } from '../../store/useToast'
import { useQueryClient } from '@tanstack/react-query'
import { LemmaClient } from '../../lib/lemma-client'
import type { GoogleMapsData, EnrichmentSignal } from '../../lib/types'

interface MapsEnrichmentCardProps {
  leadId: string
  currentMapsData?: GoogleMapsData
  currentSignals?: EnrichmentSignal[]
  onEnriched?: () => void
}

export function MapsEnrichmentCard({ leadId, currentMapsData, currentSignals, onEnriched }: MapsEnrichmentCardProps) {
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(currentMapsData?.rating?.toString() || '')
  const [reviews, setReviews] = useState(currentMapsData?.review_count?.toString() || '')
  const [category, setCategory] = useState(currentMapsData?.category || '')
  const [enriching, setEnriching] = useState(false)
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const handleEnrich = async () => {
    setEnriching(true)
    try {
      await LemmaClient.enrichLead(leadId, {
        rating: rating ? parseFloat(rating) : undefined,
        review_count: reviews ? parseInt(reviews) : undefined,
        category: category || undefined,
      })
      addToast('Lead enriched with Google Maps data', 'success')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      onEnriched?.()
      setEditing(false)
    } catch (e: any) { addToast(`Failed to enrich: ${e.message}`, 'error') }
    finally { setEnriching(false) }
  }

  const allSignals = currentSignals || []

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Google Maps Intelligence</h3>
        <Button variant="ghost" size="sm" onClick={() => setEditing(!editing)}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
        </Button>
      </div>

      {editing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Rating (1-5)" type="number" min="1" max="5" step="0.1" value={rating} onChange={(e) => setRating(e.target.value)} />
            <Input label="Review Count" type="number" min="0" value={reviews} onChange={(e) => setReviews(e.target.value)} />
          </div>
          <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Software, Consulting" />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
            <Button size="sm" onClick={handleEnrich} disabled={enriching}>{enriching ? 'Saving...' : 'Save & Enrich'}</Button>
          </div>
        </div>
      ) : (
        <>
          {currentMapsData?.rating && (
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="text-center p-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                <p className="text-lg font-bold text-[#F59E0B]">{currentMapsData.rating}</p>
                <p className="text-[10px] text-[#78716C]">Rating</p>
              </div>
              <div className="text-center p-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                <p className="text-lg font-bold text-[#1C1917] dark:text-[#FAFAF9]">{currentMapsData.review_count || 0}</p>
                <p className="text-[10px] text-[#78716C]">Reviews</p>
              </div>
              <div className="text-center p-2 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
                <p className="text-lg font-bold text-[#EA580C] truncate text-sm">{currentMapsData.category || '—'}</p>
                <p className="text-[10px] text-[#78716C]">Category</p>
              </div>
            </div>
          )}
          {allSignals.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#78716C]">Enrichment Signals</p>
              {allSignals.map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-[#78716C]">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    s.impact === 'positive' ? 'bg-[#16A34A]' : s.impact === 'negative' ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'
                  }`} />
                  <span>{s.detail}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  )
}
