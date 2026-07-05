export function detectDuplicates(leads) {
  const duplicates = []
  const checked = new Set()

  for (let i = 0; i < leads.length; i++) {
    if (checked.has(i)) continue
    const a = leads[i]
    const matches = []

    for (let j = i + 1; j < leads.length; j++) {
      if (checked.has(j)) continue
      const b = leads[j]
      let reason = null
      let score = 0

      if (a.phone && b.phone && a.phone === b.phone) {
        reason = `Same phone: ${a.phone}`
        score = 0.95
      } else if (a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase()) {
        reason = `Same email: ${a.email}`
        score = 0.95
      } else if (a.business_name && b.business_name && a.business_name.toLowerCase() === b.business_name.toLowerCase()) {
        reason = `Same business: ${a.business_name}`
        score = 0.85
      } else if (a.name && b.name) {
        const aName = a.name.toLowerCase().replace(/[^a-z]/g, '')
        const bName = b.name.toLowerCase().replace(/[^a-z]/g, '')
        if (aName === bName) {
          reason = `Similar name: ${a.name}`
          score = 0.75
        } else {
          const aParts = aName.split(/\s+/)
          const bParts = bName.split(/\s+/)
          const common = aParts.filter(p => bParts.includes(p)).length
          const maxLen = Math.max(aParts.length, bParts.length)
          if (maxLen > 0 && common / maxLen >= 0.5) {
            reason = `Similar name: "${a.name}" ~ "${b.name}"`
            score = 0.6
          }
        }
      }

      if (reason) {
        matches.push({ leadId: b.id, leadName: b.name, reason, score })
        checked.add(j)
      }
    }

    if (matches.length > 0) {
      duplicates.push({
        primaryLeadId: a.id,
        primaryLeadName: a.name,
        matches,
      })
    }
    checked.add(i)
  }

  return duplicates
}
