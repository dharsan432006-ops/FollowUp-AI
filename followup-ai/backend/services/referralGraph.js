export function buildReferralGraph(db) {
  try {
    const results = db.exec(`
      SELECT r.*, l.name as lead_name, l.business_name, l.status, ref.name as referred_by_name
      FROM referrals r
      JOIN leads l ON l.id = r.lead_id
      LEFT JOIN leads ref ON ref.id = r.referred_by_lead_id
      ORDER BY r.chain_position ASC
    `)

    if (!results || results.length === 0 || !results[0].values) return { nodes: [], edges: [], insights: [] }

    const cols = results[0].columns
    const rows = results[0].values.map(row => {
      const obj = {}
      cols.forEach((col, i) => { obj[col] = row[i] })
      return obj
    })

    const nodes = []
    const edges = []
    const seen = new Set()

    for (const r of rows) {
      if (!seen.has(r.lead_id)) {
        seen.add(r.lead_id)
        nodes.push({
          id: r.lead_id,
          name: r.lead_name,
          business: r.business_name,
          status: r.status,
          chainPosition: r.chain_position,
        })
      }
      if (r.referred_by_lead_id && !seen.has(r.referred_by_lead_id) && r.referred_by_name) {
        seen.add(r.referred_by_lead_id)
        nodes.push({
          id: r.referred_by_lead_id,
          name: r.referred_by_name,
          business: '',
          status: '',
          chainPosition: (r.chain_position || 0) - 1,
        })
      }
      if (r.referred_by_lead_id) {
        edges.push({
          source: r.referred_by_lead_id,
          target: r.lead_id,
          label: 'referred',
        })
      }
    }

    const sourceCounts = {}
    for (const r of rows) {
      const src = r.source || 'direct'
      sourceCounts[src] = (sourceCounts[src] || 0) + 1
    }

    const referrerCounts = {}
    for (const r of rows) {
      if (r.referred_by_lead_id) {
        referrerCounts[r.referred_by_name || r.referred_by_lead_id] = (referrerCounts[r.referred_by_name || r.referred_by_lead_id] || 0) + 1
      }
    }

    const insights = [
      {
        type: 'top_source',
        title: 'Highest Converting Referral Source',
        value: Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
      },
      {
        type: 'largest_network',
        title: 'Largest Referral Network',
        value: Object.entries(referrerCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
      },
    ]

    return { nodes, edges, insights }
  } catch { return { nodes: [], edges: [], insights: [] } }
}
