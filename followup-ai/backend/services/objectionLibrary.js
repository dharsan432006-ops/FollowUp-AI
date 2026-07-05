const OBJECTION_CATEGORIES = ['price', 'timing', 'trust', 'authority', 'need', 'competitor', 'budget']

const objectionKeywords = {
  price: ['expensive', 'too much', 'price', 'cost', 'pricing', 'afford', 'cheaper', 'discount', 'overpriced'],
  timing: ['not now', 'later', 'busy', 'no time', 'someday', 'maybe later', 'next quarter', 'next month'],
  trust: ['not sure', 'trust', 'unsure', 'hesitant', 'worried', 'concerned', 'scared', 'risk'],
  authority: ['check with', 'boss', 'manager', 'team', 'partner', 'decide', 'approval', 'committee'],
  need: ['don\'t need', 'not relevant', 'no use', 'not for us', 'unnecessary', 'not interested'],
  competitor: ['competitor', 'another', 'other vendor', 'other company', 'already using', 'switching from'],
  budget: ['budget', 'no budget', 'spend', 'funds', 'allocated', 'approve budget', 'cost center'],
}

export function detectObjection(messageText) {
  const text = (messageText || '').toLowerCase()
  for (const [category, keywords] of Object.entries(objectionKeywords)) {
    for (const kw of keywords) {
      if (text.includes(kw)) return { category, keyword: kw, text: messageText }
    }
  }
  return null
}

export function findSimilarObjections(db, leadId, objectionCategory) {
  try {
    const allObjections = db.exec(`
      SELECT o.*, l.name as lead_name, l.business_name
      FROM objection_library o
      JOIN leads l ON l.id = o.lead_id
      WHERE o.objection_category = ?
      AND o.successful_response IS NOT NULL
      AND o.lead_id != ?
      ORDER BY o.created_at DESC
      LIMIT 10
    `, [objectionCategory, leadId])

    if (!allObjections || allObjections.length === 0 || !allObjections[0].values) return []

    const cols = allObjections[0].columns
    return allObjections[0].values.map(row => {
      const obj = {}
      cols.forEach((col, i) => { obj[col] = row[i] })
      return obj
    })
  } catch { return [] }
}

export function findSimilarBusinessObjections(db, leadId, businessName) {
  if (!businessName) return []
  try {
    const words = businessName.toLowerCase().split(/\s+/).filter(w => w.length > 2)
    if (words.length === 0) return []
    const likeClauses = words.map(() => "l.business_name LIKE ?").join(' OR ')
    const params = words.map(w => `%${w}%`)

    const results = db.exec(`
      SELECT o.*, l.name as lead_name, l.business_name
      FROM objection_library o
      JOIN leads l ON l.id = o.lead_id
      WHERE (${likeClauses})
      AND o.successful_response IS NOT NULL
      AND o.lead_id != ?
      ORDER BY o.created_at DESC
      LIMIT 10
    `, [...params, leadId])

    if (!results || results.length === 0 || !results[0].values) return []
    const cols = results[0].columns
    return results[0].values.map(row => {
      const obj = {}
      cols.forEach((col, i) => { obj[col] = row[i] })
      return obj
    })
  } catch { return [] }
}
