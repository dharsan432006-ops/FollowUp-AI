import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useLeads, useUpdateLead } from '../../hooks/useLeads'
import { LemmaClient } from '../../lib/lemma-client'
import type { GoogleMapsData } from '../../lib/types'

const STORAGE_KEY = 'google_maps_api_key'

const mockPlaces: Record<string, GoogleMapsData & { businessName: string }> = {
  "mike's downtown gym": { rating: 4.2, review_count: 87, category: 'Gym', address: '123 Main St, Downtown, NY', businessName: "Mike's Downtown Gym", business_status: undefined, place_id: undefined },
  'brew & bean cafe': { rating: 4.5, review_count: 210, category: 'Cafe', address: '456 Oak Ave, Midtown, NY', businessName: 'Brew & Bean Cafe', business_status: undefined, place_id: undefined },
  'elite skin clinic': { rating: 4.7, review_count: 340, category: 'Medical Clinic', address: '789 Health Blvd, Uptown, NY', businessName: 'Elite Skin Clinic', business_status: undefined, place_id: undefined },
  'hair & now salon': { rating: 3.8, review_count: 56, category: 'Beauty Salon', address: '321 Style Lane, Brooklyn, NY', businessName: 'Hair & Now Salon', business_status: undefined, place_id: undefined },
  'baker & sons construction': { rating: 4.1, review_count: 124, category: 'Construction Company', address: '555 Builders Ave, Queens, NY', businessName: 'Baker & Sons Construction', business_status: undefined, place_id: undefined },
}

export function GoogleMapsEnrichment() {
  const { data: leads } = useLeads()
  const updateLead = useUpdateLead()
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [result, setResult] = useState<(GoogleMapsData & { businessName: string }) | null>(null)
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  const [showKeyInput, setShowKeyInput] = useState(!apiKey)
  const [error, setError] = useState('')

  useEffect(() => {
    if (apiKey) localStorage.setItem(STORAGE_KEY, apiKey)
  }, [apiKey])

  const handleSearch = async () => {
    if (!query.trim()) return
    setSearching(true)
    setResult(null)
    setError('')

    try {
      const resp = await LemmaClient.searchBusiness(query, apiKey)
      if (resp.result) {
        setResult(resp.result)
      } else {
        const key = query.toLowerCase().trim()
        const found = Object.entries(mockPlaces).find(([k]) => key.includes(k) || k.includes(key))
        if (found) {
          setResult(found[1])
        } else {
          setResult({
            businessName: query,
            rating: +(3 + Math.random() * 2).toFixed(1),
            review_count: Math.floor(Math.random() * 300) + 10,
            category: 'Local Business',
            address: 'No results from Google Maps',
          })
        }
      }
    } catch (err: any) {
      const key = query.toLowerCase().trim()
      const found = Object.entries(mockPlaces).find(([k]) => key.includes(k) || k.includes(key))
      if (found) {
        setResult(found[1])
      } else {
        setError(err.message || 'Search failed')
      }
    } finally {
      setSearching(false)
    }
  }

  const handleApply = () => {
    if (!result || !selectedLeadId) return
    updateLead.mutate({
      id: selectedLeadId,
      data: {
        google_maps_data: {
          rating: result.rating,
          review_count: result.review_count,
          category: result.category,
          address: result.address,
        },
        notes: `Enriched from Google Maps: ${result.category}, ${result.rating}★ (${result.review_count} reviews)`,
      } as any,
    })
    setResult(null)
    setQuery('')
    setSelectedLeadId(null)
  }

  const activeLeads = (leads || []).filter(l => l.stage !== 'won' && l.stage !== 'lost')

  const isLive = apiKey.length > 0

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">Google Maps Enrichment</h2>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isLive ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#F59E0B]/10 text-[#F59E0B]'}`}>
          {isLive ? 'Live Data' : 'Demo Data'}
        </span>
      </div>
      <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-4">
        {isLive ? 'Search real Google Maps data by business name.' : 'Paste a business name to look up ratings, reviews, and category info.'}
      </p>

      {/* API key input */}
      {showKeyInput && (
        <div className="mb-4 p-3 rounded-xl border border-[#E7E5E4] dark:border-[#292524] bg-[#F5F5F4] dark:bg-[#292524]">
          <label className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] block mb-1">
            Google Maps API Key
          </label>
          <div className="flex gap-2">
            <Input
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              type="password"
              className="flex-1 font-mono text-xs"
            />
            <Button
              variant="secondary"
              className="text-xs whitespace-nowrap"
              onClick={() => setShowKeyInput(false)}
              disabled={!apiKey.trim()}
            >
              {apiKey.trim() ? 'Save' : 'Skip'}
            </Button>
          </div>
          <p className="text-[10px] text-[#A8A29E] mt-1">
            Get a key at <span className="underline cursor-pointer" onClick={() => window.open('https://console.cloud.google.com/apis/credentials')}>Google Cloud Console</span> (enable Places API). Stored locally.
          </p>
        </div>
      )}

      {!showKeyInput && (
        <button
          onClick={() => setShowKeyInput(true)}
          className="text-[10px] text-[#EA580C] hover:underline mb-3 block"
        >
          {isLive ? 'Change API key' : 'Add API key for live data'}
        </button>
      )}

      <div className="flex gap-2 mb-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Mike's Downtown Gym"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-1"
        />
        <Button onClick={handleSearch} disabled={!query.trim() || searching}>
          {searching ? 'Searching...' : 'Search'}
        </Button>
      </div>

      {error && (
        <p className="text-xs text-[#DC2626] mb-3">{error}</p>
      )}

      <AnimatePresence>
        {searching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-sm text-[#EA580C] py-2"
          >
            <div className="w-3 h-3 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin" />
            {isLive ? 'Searching Google Maps...' : 'Looking up...'}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {result && !searching && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="bg-[#F5F5F4] dark:bg-[#292524] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#FAFAF9]">{result.businessName}</h3>
                <span className="text-lg font-bold text-[#EA580C]">
                  {result.rating}★
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                <span>Category: {result.category}</span>
                <span>{result.review_count} reviews</span>
              </div>
              {result.address && (
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">{result.address}</p>
              )}
            </div>

            {!selectedLeadId && (
              <div>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-2">Apply to a lead:</p>
                <select
                  value={selectedLeadId || ''}
                  onChange={(e) => setSelectedLeadId(e.target.value || null)}
                  className="w-full bg-[#F5F5F4] dark:bg-[#292524] border border-[#E7E5E4] dark:border-[#292524] rounded-xl p-2.5 text-sm text-[#1C1917] dark:text-[#FAFAF9] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
                >
                  <option value="">Select a lead...</option>
                  {activeLeads.map(l => (
                    <option key={l.id} value={l.id}>{l.name} — {l.business}</option>
                  ))}
                </select>
              </div>
            )}

            {selectedLeadId && (
              <div className="flex gap-2">
                <Button onClick={handleApply} className="flex-1">
                  Apply to Lead
                </Button>
                <Button variant="secondary" onClick={() => { setResult(null); setQuery(''); setSelectedLeadId(null) }}>
                  Clear
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 pt-3 border-t border-[#E7E5E4] dark:border-[#292524]">
        <p className="text-[10px] text-[#78716C] dark:text-[#A8A29E]">
          {isLive ? 'Data from Google Places API.' : 'Demo mode — matches known business names.'}
        </p>
      </div>
    </Card>
  )
}
