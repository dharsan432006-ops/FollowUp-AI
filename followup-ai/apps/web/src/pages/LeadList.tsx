import { useState } from 'react'
import { useLeads, useCreateLead } from '../hooks/useLeads'
import { LeadTable } from '../components/leads/LeadTable'
import { LeadCard } from '../components/leads/LeadCard'
import { AddLeadModal } from '../components/leads/AddLeadModal'
import { CSVImportModal } from '../components/leads/CSVImportModal'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { EmptyState } from '../components/ui/EmptyState'
import { Skeleton } from '../components/ui/Skeleton'
import { exportLeadsToCSV } from '../lib/csv-utils'
import type { LeadStage, LeadScore } from '../lib/types'
import { STAGE_LABELS } from '../lib/types'

export function LeadList() {
  const { data: leads, isLoading } = useLeads()
  const [view, setView] = useState<'table' | 'card'>('table')
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStage, setFilterStage] = useState<LeadStage | ''>('')
  const [filterScore, setFilterScore] = useState<LeadScore | ''>('')
  const [filterTag, setFilterTag] = useState('')
  const [filterSource, setFilterSource] = useState('')
  const [csvModalOpen, setCsvModalOpen] = useState(false)
  const createLead = useCreateLead()

  const filtered = (leads || []).filter((lead) => {
    if (search && !lead.name.toLowerCase().includes(search.toLowerCase()) && !lead.business.toLowerCase().includes(search.toLowerCase())) return false
    if (filterStage && lead.stage !== filterStage) return false
    if (filterScore && lead.score !== filterScore) return false
    if (filterTag && !lead.tags.some((t) => t.toLowerCase().includes(filterTag.toLowerCase()))) return false
    if (filterSource && !lead.source.toLowerCase().includes(filterSource.toLowerCase())) return false
    return true
  })

  const allTags = [...new Set(leads?.flatMap((l) => l.tags) || [])]
  const allSources = [...new Set(leads?.map((l) => l.source) || [])]

  if (!isLoading && leads && leads.length === 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Leads</h1>
        </div>
        <EmptyState
          icon={<svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
          title="No leads yet"
          description="Start building your pipeline by adding your first lead."
          actions={<Button onClick={() => setModalOpen(true)}>Add Lead</Button>}
        />
        <AddLeadModal open={modalOpen} onClose={() => setModalOpen(false)} />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9]">Leads</h1>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="sm" onClick={() => exportLeadsToCSV(leads || [])} title="Export CSV">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCsvModalOpen(true)} title="Import CSV">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              <span className="hidden sm:inline">Import</span>
            </Button>
            <div className="hidden sm:flex border border-[#E7E5E4] dark:border-[#292524] rounded-lg overflow-hidden">
            <button
              onClick={() => setView('table')}
              className={`p-2 cursor-pointer ${view === 'table' ? 'bg-[#F5F5F4] dark:bg-[#292524] text-[#EA580C]' : 'text-[#78716C]'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            </button>
            <button
              onClick={() => setView('card')}
              className={`p-2 cursor-pointer ${view === 'card' ? 'bg-[#F5F5F4] dark:bg-[#292524] text-[#EA580C]' : 'text-[#78716C]'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            </button>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            Add Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3 mb-4">
        <Input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="col-span-2 sm:w-48"
        />
        <select
          value={filterStage}
          onChange={(e) => setFilterStage(e.target.value as LeadStage | '')}
          className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
        >
          <option value="">All Stages</option>
          {(Object.entries(STAGE_LABELS) as [LeadStage, string][]).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select
          value={filterScore}
          onChange={(e) => setFilterScore(e.target.value as LeadScore | '')}
          className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
        >
          <option value="">All Scores</option>
          <option value="hot">Hot</option>
          <option value="warm">Warm</option>
          <option value="cold">Cold</option>
        </select>
        <select
          value={filterTag}
          onChange={(e) => setFilterTag(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
        >
          <option value="">All Tags</option>
          {allTags.map((tag) => (<option key={tag} value={tag}>{tag}</option>))}
        </select>
        <select
          value={filterSource}
          onChange={(e) => setFilterSource(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
        >
          <option value="">All Sources</option>
          {allSources.map((source) => (<option key={source} value={source}>{source}</option>))}
        </select>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : view === 'table' ? (
        <div className="bg-white dark:bg-[#1C1917] border border-[#E7E5E4] dark:border-[#292524] rounded-xl overflow-hidden">
          <LeadTable leads={filtered} />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}

      <AddLeadModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <CSVImportModal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        onImport={(newLeads) => {
          newLeads.forEach((l) => createLead.mutate(l as any))
        }}
        existingLeads={leads || []}
      />
    </div>
  )
}
