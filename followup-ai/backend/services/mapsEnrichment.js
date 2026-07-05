import { safeParse } from '../db.js'

export function enrichWithMapsData(lead, providedData) {
  const mapsData = safeParse(lead.google_maps_data, {})
  const existingSignals = safeParse(lead.enrichment_signals, [])

  if (providedData.rating !== undefined) mapsData.rating = providedData.rating
  if (providedData.review_count !== undefined) mapsData.review_count = providedData.review_count
  if (providedData.category !== undefined) mapsData.category = providedData.category
  if (providedData.address !== undefined) mapsData.address = providedData.address
  if (providedData.business_status !== undefined) mapsData.business_status = providedData.business_status

  const newSignals = []

  if (mapsData.rating !== undefined) {
    let signalScore = 0
    if (mapsData.rating >= 4.5) signalScore = 5
    else if (mapsData.rating >= 4.0) signalScore = 3
    else if (mapsData.rating >= 3.5) signalScore = 0
    else signalScore = -3

    newSignals.push({
      type: 'rating',
      score: signalScore,
      detail: `Google rating: ${mapsData.rating}/5 (${mapsData.review_count || 0} reviews)`,
      impact: signalScore > 0 ? 'positive' : signalScore < 0 ? 'negative' : 'neutral',
    })
  }

  if (mapsData.review_count > 100) {
    newSignals.push({
      type: 'review_volume',
      score: 3,
      detail: `${mapsData.review_count} reviews — established business`,
      impact: 'positive',
    })
  } else if (mapsData.review_count > 20) {
    newSignals.push({
      type: 'review_volume',
      score: 1,
      detail: `${mapsData.review_count} reviews — moderately established`,
      impact: 'positive',
    })
  }

  if (mapsData.category) {
    const highValueCategories = ['software', 'technology', 'saas', 'consulting', 'medical', 'legal']
    const isHighValue = highValueCategories.some(c => (mapsData.category || '').toLowerCase().includes(c))
    if (isHighValue) {
      newSignals.push({
        type: 'category',
        score: 3,
        detail: `Category: ${mapsData.category}`,
        impact: 'positive',
      })
    }
  }

  if (mapsData.business_status === 'CLOSED_PERMANENTLY') {
    newSignals.push({
      type: 'business_status',
      score: -20,
      detail: 'Business is permanently closed',
      impact: 'negative',
    })
  }

  const allSignals = [...existingSignals, ...newSignals]

  return {
    mapsData,
    signals: allSignals,
    newSignals,
  }
}
