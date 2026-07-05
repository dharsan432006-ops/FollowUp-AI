function getHistory(lead) {
  try {
    return JSON.parse(lead.conversation_history || '[]')
  } catch {
    return []
  }
}

function computePositiveRate(leads) {
  if (leads.length === 0) return { rate: 0, count: 0 }
  const positive = leads.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested')
  return { rate: Math.round((positive.length / leads.length) * 100), count: positive.length }
}

function classifyDelta(delta) {
  if (delta >= 30) return { strength: 'strong', label: 'Strong correlation' }
  if (delta >= 15) return { strength: 'moderate', label: 'Moderate correlation' }
  if (delta >= 5) return { strength: 'weak', label: 'Weak correlation' }
  return { strength: 'none', label: 'No significant correlation' }
}

function dayName(dateStr) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[new Date(dateStr).getDay()]
}

function pricingMsgsBefore(history) {
  let count = 0
  for (const m of history) {
    count++
    if (/\b(price|cost|pricing|how much|rate|quote|expensive|budget)\b/i.test(m.message || '')) {
      return count
    }
  }
  return Infinity
}

export function generateDealInsights(leads) {
  const allLeads = leads
  const openLeads = allLeads.filter(l => l.status !== 'won' && l.status !== 'lost')
  const results = []

  // ── 1. Response time ──────────────────────────────────────────────
  const fastLeads = []
  const slowLeads = []
  for (const l of allLeads) {
    const h = getHistory(l)
    if (h.length < 2) continue
    const t1 = new Date(h[0].timestamp || Date.now()).getTime()
    const t2 = new Date(h[1].timestamp || Date.now()).getTime()
    if ((t2 - t1) < 86400000) fastLeads.push(l)
    else slowLeads.push(l)
  }
  if (fastLeads.length >= 3) {
    const fastR = computePositiveRate(fastLeads)
    const slowR = computePositiveRate(slowLeads)
    const delta = Math.abs(fastR.rate - slowR.rate)
    const corr = classifyDelta(delta)

    const matchedOpen = openLeads.filter(l => {
      const h = getHistory(l)
      if (h.length < 2) return false
      const t1 = new Date(h[0].timestamp || Date.now()).getTime()
      const t2 = new Date(h[1].timestamp || Date.now()).getTime()
      return (t2 - t1) < 86400000
    })

    const supporting = fastLeads.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested')
    results.push({
      insight_type: 'trend',
      title: fastR.rate >= slowR.rate
        ? 'Respond within 24h to double your win rate'
        : 'Slower response leads are converting better — investigate timing',
      description: `Leads with first reply ≤24h show ${fastR.rate}% positive outcome vs ${slowR.rate}% for slower replies.`,
      chart_data: [
        { name: 'Fast ≤24h', value: fastR.rate, fill: fastR.rate >= slowR.rate ? '#16A34A' : '#78716C' },
        { name: 'Slow >24h', value: slowR.rate, fill: slowR.rate > fastR.rate ? '#16A34A' : '#78716C' },
      ],
      sample_size: fastLeads.length + slowLeads.length,
      supporting_lead_ids: supporting.map(l => l.id),
      supporting_lead_names: supporting.map(l => l.name),
      correlation_strength: corr.strength,
      correlation_detail: `Tested response time (≤24h vs >24h) against outcome (won/hot/interested vs rest). Fast-reply leads: ${fastR.count}/${fastLeads.length} positive (${fastR.rate}%). Slow-reply leads: ${slowR.count}/${slowLeads.length} positive (${slowR.rate}%). Difference: ${delta} percentage points.`,
      tested_variable: 'Response Time',
      actionability_score: Math.round((matchedOpen.length / Math.max(openLeads.length, 1)) * 100),
      actionable_lead_ids: matchedOpen.map(l => l.id),
      actionable_lead_names: matchedOpen.map(l => l.name),
      actionable_message: matchedOpen.length > 0
        ? `${matchedOpen.length} of your current open lead${matchedOpen.length > 1 ? 's' : ''} ${matchedOpen.length > 1 ? 'are' : 'is'} getting fast replies — keep it up!`
        : null,
    })
  }

  // ── 2. Channel type ───────────────────────────────────────────────
  const channelMap = {}
  for (const l of allLeads) {
    const ch = l.channel || 'email'
    if (!channelMap[ch]) channelMap[ch] = []
    channelMap[ch].push(l)
  }
  const channelEntries = Object.entries(channelMap).filter(([, ls]) => ls.length >= 2)
  if (channelEntries.length >= 2) {
    const channelRates = channelEntries.map(([ch, ls]) => {
      const r = computePositiveRate(ls)
      return { channel: ch, rate: r.rate, leads: ls, count: r.count, total: ls.length }
    })
    channelRates.sort((a, b) => b.rate - a.rate)
    const best = channelRates[0]
    const worst = channelRates[channelRates.length - 1]
    const delta = Math.abs(best.rate - worst.rate)
    const corr = classifyDelta(delta)

    const bestOpen = openLeads.filter(l => (l.channel || 'email') === best.channel)
    const worstOpen = openLeads.filter(l => (l.channel || 'email') === worst.channel)

    results.push({
      insight_type: 'recommendation',
      title: `${best.channel.charAt(0).toUpperCase() + best.channel.slice(1)} is your best channel (${best.rate}% positive)`,
      description: `${best.channel} leads convert at ${best.rate}% vs ${worst.rate}% for ${worst.channel}. Consider shifting ${worst.channel} leads to warmer channels.`,
      chart_data: channelRates.map(cr => {
        const colorMap = { whatsapp: '#EA580C', call: '#F59E0B', instore: '#16A34A', email: '#78716C' }
        return { name: cr.channel.charAt(0).toUpperCase() + cr.channel.slice(1), value: cr.rate, fill: colorMap[cr.channel] || '#78716C' }
      }),
      sample_size: allLeads.length,
      supporting_lead_ids: best.leads.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.id),
      supporting_lead_names: best.leads.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.name),
      correlation_strength: corr.strength,
      correlation_detail: `Tested channel type against outcome. Best: ${best.channel} (${best.rate}%, ${best.count}/${best.total}). Worst: ${worst.channel} (${worst.rate}%, ${worst.count}/${worst.total}). Difference: ${delta} percentage points.`,
      tested_variable: 'Channel Type',
      actionability_score: Math.round((bestOpen.length / Math.max(openLeads.length, 1)) * 100),
      actionable_lead_ids: bestOpen.map(l => l.id),
      actionable_lead_names: bestOpen.map(l => l.name),
      actionable_message: worstOpen.length > 0
        ? `${worstOpen.length} open lead${worstOpen.length > 1 ? 's' : ''} on ${worst.channel} could be shifted to a warmer channel`
        : null,
    })
  }

  // ── 3. Pricing discussion timing ──────────────────────────────────
  const earlyPricingLeads = []
  const latePricingLeads = []
  const noPricingLeads = []
  for (const l of allLeads) {
    const h = getHistory(l)
    if (h.length === 0) continue
    const msgsBefore = pricingMsgsBefore(h)
    if (msgsBefore === Infinity) {
      noPricingLeads.push(l)
    } else if (msgsBefore <= 3) {
      earlyPricingLeads.push(l)
    } else {
      latePricingLeads.push(l)
    }
  }
  if (earlyPricingLeads.length >= 2 || latePricingLeads.length >= 2) {
    const earlyR = computePositiveRate(earlyPricingLeads)
    const lateOR = computePositiveRate(latePricingLeads)
    const noR = computePositiveRate(noPricingLeads)
    const bestR = earlyR.rate >= lateOR.rate ? earlyR : lateOR
    const worstR = earlyR.rate < lateOR.rate ? earlyR : lateOR
    const delta = Math.abs(bestR.rate - Math.max(noR.rate, worstR.rate))
    const corr = classifyDelta(delta)

    const bestGroup = earlyR.rate >= lateOR.rate ? earlyPricingLeads : latePricingLeads
    const pricingOpen = openLeads.filter(l => {
      const h = getHistory(l)
      return pricingMsgsBefore(h) <= 3
    })

    results.push({
      insight_type: 'behavioral',
      title: earlyR.rate >= lateOR.rate
        ? 'Leads who ask about pricing early (within 3 messages) convert better'
        : 'Price-sensitive leads convert after more conversation — build value first',
      description: earlyR.rate >= lateOR.rate
        ? `Early pricing askers show ${earlyR.rate}% positive outcome vs ${noR.rate}% for those who never ask. Surface pricing sooner.`
        : `Leads who discuss pricing later show ${lateOR.rate}% positive outcome vs ${noR.rate}% for those who never ask. Build value before discussing price.`,
      chart_data: [
        { name: 'Early Pricing (≤3 msgs)', value: earlyPricingLeads.length > 0 ? earlyR.rate : 0, fill: '#EA580C' },
        { name: 'Late Pricing (>3 msgs)', value: latePricingLeads.length > 0 ? lateOR.rate : 0, fill: '#F59E0B' },
        { name: 'Never Asked Pricing', value: noR.rate, fill: '#78716C' },
      ],
      sample_size: earlyPricingLeads.length + latePricingLeads.length + noPricingLeads.length,
      supporting_lead_ids: bestGroup.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.id),
      supporting_lead_names: bestGroup.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.name),
      correlation_strength: corr.strength,
      correlation_detail: `Tested number of messages before pricing was discussed against outcome. Early (≤3 msgs): ${earlyR.count}/${earlyPricingLeads.length} positive (${earlyR.rate}%). Late (>3 msgs): ${lateOR.count}/${latePricingLeads.length} positive (${lateOR.rate}%). Never asked: ${noR.count}/${noPricingLeads.length} positive (${noR.rate}%).`,
      tested_variable: 'Pricing Timing',
      actionability_score: Math.round((pricingOpen.length / Math.max(openLeads.length, 1)) * 100),
      actionable_lead_ids: pricingOpen.map(l => l.id),
      actionable_lead_names: pricingOpen.map(l => l.name),
      actionable_message: pricingOpen.length > 0
        ? `${pricingOpen.length} open lead${pricingOpen.length > 1 ? 's have' : ' has'} discussed pricing — follow up with a clear offer`
        : null,
    })
  }

  // ── 4. Message length (first message) — median split ────────────────
  const msgLengths = []
  for (const l of allLeads) {
    const h = getHistory(l)
    const firstMsg = h.find(m => m.sender === 'lead')
    if (!firstMsg) continue
    msgLengths.push({ lead: l, len: (firstMsg.message || '').length })
  }
  if (msgLengths.length >= 4) {
    msgLengths.sort((a, b) => a.len - b.len)
    const medianIdx = Math.floor(msgLengths.length / 2)
    const threshold = msgLengths[medianIdx].len
    const shortGroup = msgLengths.filter(x => x.len <= threshold)
    const longGroup = msgLengths.filter(x => x.len > threshold)
    if (shortGroup.length >= 2 && longGroup.length >= 2) {
      const shortLeads = shortGroup.map(x => x.lead)
      const longLeads = longGroup.map(x => x.lead)
      const shortR = computePositiveRate(shortLeads)
      const longR = computePositiveRate(longLeads)
      const delta = Math.abs(shortR.rate - longR.rate)
      const corr = classifyDelta(delta)

      results.push({
        insight_type: 'behavioral',
        title: corr.strength === 'none'
          ? 'Tested: message length does not significantly affect outcomes'
          : `Shorter first messages (≤${threshold}c) show ${shortR.rate >= longR.rate ? 'higher' : 'lower'} engagement`,
        description: corr.strength === 'none'
          ? `Leads with shorter first messages (≤${threshold} chars) and longer ones both show similar outcomes (${shortR.rate}% vs ${longR.rate}%). Message length alone is not a reliable predictor.`
          : `Leads who send shorter first messages (≤${threshold} chars) show ${shortR.rate}% positive outcome vs ${longR.rate}% for longer messages.`,
        chart_data: [
          { name: `Short (≤${threshold}c)`, value: shortR.rate, fill: shortR.rate >= longR.rate ? '#16A34A' : '#78716C' },
          { name: `Long (>${threshold}c)`, value: longR.rate, fill: longR.rate > shortR.rate ? '#16A34A' : '#78716C' },
        ],
        sample_size: shortLeads.length + longLeads.length,
        supporting_lead_ids: corr.strength !== 'none'
          ? (shortR.rate >= longR.rate ? shortLeads : longLeads).filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.id)
          : [],
        supporting_lead_names: corr.strength !== 'none'
          ? (shortR.rate >= longR.rate ? shortLeads : longLeads).filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.name)
          : [],
        correlation_strength: corr.strength,
        correlation_detail: `Tested first message length (≤${threshold} chars vs >${threshold} chars) against outcome. Short: ${shortR.count}/${shortLeads.length} positive (${shortR.rate}%). Long: ${longR.count}/${longLeads.length} positive (${longR.rate}%). Difference: ${delta} percentage points.`,
        tested_variable: 'Message Length',
        actionability_score: 0,
        actionable_lead_ids: [],
        actionable_lead_names: [],
        actionable_message: null,
      })
    }
  }

  // ── 5. Day of week (first contact) ────────────────────────────────
  const dayMap = {}
  for (const l of allLeads) {
    const h = getHistory(l)
    if (h.length === 0) continue
    const day = dayName(h[0].timestamp || l.created_at || Date.now())
    if (!dayMap[day]) dayMap[day] = []
    dayMap[day].push(l)
  }
  const dayEntries = Object.entries(dayMap).filter(([, ls]) => ls.length >= 2)
  if (dayEntries.length >= 2) {
    const dayRates = dayEntries.map(([day, ls]) => {
      const r = computePositiveRate(ls)
      return { day, rate: r.rate, leads: ls, count: r.count, total: ls.length }
    })
    dayRates.sort((a, b) => b.rate - a.rate)
    const bestDay = dayRates[0]
    const worstDay = dayRates[dayRates.length - 1]
    const delta = Math.abs(bestDay.rate - worstDay.rate)
    const corr = classifyDelta(delta)

    const bestDayOpen = openLeads.filter(l => {
      const h = getHistory(l)
      return h.length > 0 && dayName(h[0].timestamp || l.created_at || Date.now()) === bestDay.day
    })

    results.push({
      insight_type: 'trend',
      title: corr.strength === 'none'
        ? 'Tested: day of first contact does not significantly affect outcome'
        : `${bestDay.day} is your best day for new leads (${bestDay.rate}% positive)`,
      description: corr.strength === 'none'
        ? `Lead outcomes are distributed evenly across days of the week (range: ${worstDay.rate}%-${bestDay.rate}%). When a lead first reaches out does not predict success.`
        : `Leads who first contact on ${bestDay.day} show ${bestDay.rate}% positive outcome vs ${worstDay.rate}% on ${worstDay.day}. Schedule outreach accordingly.`,
      chart_data: dayRates.map(dr => ({
        name: dr.day.slice(0, 3),
        value: dr.rate,
        fill: dr.day === bestDay.day ? '#EA580C' : dr.day === worstDay.day ? '#DC2626' : '#78716C',
      })),
      sample_size: dayRates.reduce((s, d) => s + d.total, 0),
      supporting_lead_ids: corr.strength !== 'none'
        ? bestDay.leads.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.id)
        : [],
      supporting_lead_names: corr.strength !== 'none'
        ? bestDay.leads.filter(l => l.status === 'won' || l.status === 'hot' || l.status === 'interested').map(l => l.name)
        : [],
      correlation_strength: corr.strength,
      correlation_detail: `Tested day of week of first contact against outcome. Best: ${bestDay.day} (${bestDay.rate}%, ${bestDay.count}/${bestDay.total}). Worst: ${worstDay.day} (${worstDay.rate}%, ${worstDay.count}/${worstDay.total}). Range: ${delta} percentage points.`,
      tested_variable: 'Day of Week',
      actionability_score: corr.strength !== 'none'
        ? Math.round((bestDayOpen.length / Math.max(openLeads.length, 1)) * 100)
        : 0,
      actionable_lead_ids: corr.strength !== 'none' ? bestDayOpen.map(l => l.id) : [],
      actionable_lead_names: corr.strength !== 'none' ? bestDayOpen.map(l => l.name) : [],
      actionable_message: corr.strength !== 'none' && bestDayOpen.length > 0
        ? `${bestDayOpen.length} open lead${bestDayOpen.length > 1 ? 's' : ''} first contacted on ${bestDay.day} — prime time to follow up`
        : null,
    })
  }

  results.sort((a, b) => {
    const aScore = a.actionability_score + (a.correlation_strength === 'none' ? -100 : 0)
    const bScore = b.actionability_score + (b.correlation_strength === 'none' ? -100 : 0)
    return bScore - aScore
  })

  return results
}
