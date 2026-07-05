import { useState, useRef } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { parseCSV, detectDuplicateLead } from '../../lib/csv-utils'

interface CSVImportModalProps {
  open: boolean
  onClose: () => void
  onImport: (leads: Array<{ name: string; business?: string; email?: string; phone?: string; source?: string }>) => void
  existingLeads: any[]
}

export function CSVImportModal({ open, onClose, onImport, existingLeads }: CSVImportModalProps) {
  const [preview, setPreview] = useState<Array<Record<string, string>> | null>(null)
  const [duplicates, setDuplicates] = useState<Array<{ row: number; name: string }>>([])
  const [importing, setImporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = reader.result as string
      const parsed = parseCSV(text)
      setPreview(parsed)

      const dups: Array<{ row: number; name: string }> = []
      parsed.forEach((row, i) => {
        const dup = detectDuplicateLead({ name: row['name'] || row['business name'] || '', email: row['email'], phone: row['phone'] }, existingLeads)
        if (dup) dups.push({ row: i + 2, name: dup.name })
      })
      setDuplicates(dups)
    }
    reader.readAsText(file)
  }

  const handleImport = () => {
    if (!preview) return
    setImporting(true)
    const leads = preview.map((row) => ({
      name: row['name'] || row['business name'] || '',
      business: row['business'] || row['company'] || '',
      email: row['email'] || '',
      phone: row['phone'] || row['phone number'] || '',
      source: row['source'] || 'imported',
    })).filter((l) => l.name)
    onImport(leads)
    setImporting(false)
    setPreview(null)
    setDuplicates([])
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Import Leads from CSV">
      <div className="space-y-4">
        <div className="text-sm text-[#78716C] dark:text-[#A8A29E]">
          Upload a CSV file with columns: <strong>name</strong> (required), business, email, phone, source.
        </div>

        {!preview ? (
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-[#E7E5E4] dark:border-[#292524] rounded-xl p-8 text-center cursor-pointer hover:border-[#EA580C]/30 transition-colors"
          >
            <svg className="w-8 h-8 text-[#78716C] mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">Click to upload CSV</p>
            <p className="text-xs text-[#A8A29E] mt-1">or drag and drop</p>
            <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
          </div>
        ) : (
          <>
            <div className="bg-[#F5F5F4] dark:bg-[#292524] rounded-lg p-3 max-h-48 overflow-y-auto">
              <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E] mb-2">{preview.length} rows found</p>
              {preview.slice(0, 5).map((row, i) => (
                <div key={i} className="text-xs text-[#1C1917] dark:text-[#FAFAF9] py-1 border-b border-[#E7E5E4] dark:border-[#292524] last:border-0">
                  {row['name'] || row['business name'] || `Row ${i + 2}`}
                  {row['email'] && <span className="text-[#A8A29E]"> · {row['email']}</span>}
                  {row['business'] && <span className="text-[#A8A29E]"> · {row['business']}</span>}
                </div>
              ))}
              {preview.length > 5 && <p className="text-xs text-[#A8A29E] mt-1">...and {preview.length - 5} more</p>}
            </div>

            {duplicates.length > 0 && (
              <div className="bg-[#F59E0B]/5 border border-[#F59E0B]/20 rounded-lg p-3">
                <p className="text-xs font-medium text-[#F59E0B]">⚠ {duplicates.length} potential duplicate(s) detected</p>
                {duplicates.slice(0, 3).map((d) => (
                  <p key={d.row} className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">Row {d.row}: "{d.name}" already exists</p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => { setPreview(null); setDuplicates([]) }}>
                Cancel
              </Button>
              <Button onClick={handleImport} disabled={importing}>
                {importing ? 'Importing...' : `Import ${preview.length} Leads`}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
