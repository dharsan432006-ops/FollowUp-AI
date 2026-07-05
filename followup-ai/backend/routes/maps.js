import { Router } from 'express'

const router = Router()

router.post('/search', async (req, res) => {
  try {
    const { query, apiKey } = req.body
    if (!query) return res.status(400).json({ error: 'query is required' })
    if (!apiKey) return res.status(400).json({ error: 'Google Maps API key is required' })

    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${apiKey}`
    const resp = await fetch(url)
    const data = await resp.json()

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return res.status(502).json({ error: `Google Places API error: ${data.status}`, detail: data.error_message })
    }

    const place = data.results?.[0] || null
    if (!place) {
      return res.json({ result: null })
    }

    const category = place.types
      ? place.types.filter(t => t !== 'point_of_interest' && t !== 'establishment' && t !== 'food').slice(0, 1).map(t => t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()))[0] || 'Local Business'
      : 'Local Business'

    res.json({
      result: {
        businessName: place.name,
        rating: place.rating || null,
        review_count: place.user_ratings_total || 0,
        category,
        address: place.formatted_address || '',
        business_status: place.business_status || null,
        place_id: place.place_id,
      },
    })
  } catch (err) {
    console.error('Maps search error:', err)
    res.status(500).json({ error: err.message })
  }
})

export default router
