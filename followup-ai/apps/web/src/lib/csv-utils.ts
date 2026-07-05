export function exportLeadsToCSV(leads: any[]): void {
  const headers = ['Name', 'Business', 'Email', 'Phone', 'Stage', 'Score', 'Source', 'Tags', 'Last Contact', 'Notes', 'AI Summary']
  const rows = leads.map((l) => [
    l.name,
    l.business,
    l.email,
    l.phone,
    l.stage,
    l.score,
    l.source,
    (l.tags || []).join('; '),
    l.lastContact ? new Date(l.lastContact).toLocaleDateString() : '',
    l.notes || '',
    l.aiSummary || '',
  ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))

  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `followup-ai-leads-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function parseCSV(text: string): Array<Record<string, string>> {
  const lines = text.split('\n').filter((l) => l.trim())
  if (lines.length < 2) return []

  const headers = parseCSVLine(lines[0])
  return lines.slice(1).map((line) => {
    const values = parseCSVLine(line)
    const row: Record<string, string> = {}
    headers.forEach((h, i) => {
      row[h.toLowerCase()] = values[i] || ''
    })
    return row
  })
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

export function detectDuplicateLead(lead: { name: string; email?: string; phone?: string }, existingLeads: any[]): any | null {
  return existingLeads.find(
    (l) =>
      l.name.toLowerCase() === lead.name.toLowerCase() ||
      (lead.email && l.email?.toLowerCase() === lead.email?.toLowerCase()) ||
      (lead.phone && l.phone === lead.phone),
  ) || null
}
