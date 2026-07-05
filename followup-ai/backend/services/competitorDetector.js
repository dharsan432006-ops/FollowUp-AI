const competitorKeywords = [
  'agency', 'freelancer', 'web designer', 'developer', 'another company',
  'other vendor', 'competitor', 'alternative', 'another provider',
  'other platform', 'different solution', 'another tool',
]

const competitorNames = [
  'hubspot', 'salesforce', 'zoho', 'pipedrive', 'freshsales',
  'close', 'copper', 'nimble', 'insightly', 'zendesk',
  'intercom', 'drift', 'outreach', 'salesloft', 'woocommerce',
  'shopify', 'wix', 'squarespace', 'wordpress', 'godaddy',
]

export function detectCompetitorMentions(conversationHistory) {
  const mentions = []
  for (const msg of conversationHistory) {
    const text = (msg.message || msg.content || '').toLowerCase()
    for (const kw of competitorKeywords) {
      if (text.includes(kw)) {
        mentions.push({
          type: 'generic_keyword',
          keyword: kw,
          message: msg.message || msg.content,
          sender: msg.sender,
          timestamp: msg.timestamp,
        })
      }
    }
    for (const name of competitorNames) {
      if (text.includes(name)) {
        mentions.push({
          type: 'competitor_name',
          keyword: name,
          message: msg.message || msg.content,
          sender: msg.sender,
          timestamp: msg.timestamp,
        })
      }
    }
  }

  const uniqueKeywords = [...new Set(mentions.map(m => m.keyword))]

  let insight = null
  let strategy = null

  if (uniqueKeywords.length > 0) {
    if (uniqueKeywords.some(k => ['price', 'expensive', 'cheaper'].includes(k))) {
      insight = 'Lead is comparing pricing with alternatives'
      strategy = 'Emphasize value and ROI, not price. Share case studies showing measurable results.'
    } else if (uniqueKeywords.some(k => ['agency', 'freelancer'].includes(k))) {
      insight = 'Lead may be exploring agency or freelance options'
      strategy = 'Highlight your unique process, reliability, and support — differentiators against freelancers.'
    } else if (uniqueKeywords.some(k => ['hubspot', 'salesforce'].includes(k))) {
      insight = 'Lead is evaluating against enterprise CRM platforms'
      strategy = 'Position as lightweight, affordable alternative with faster setup and AI-native features.'
    } else {
      insight = `Lead mentioned: ${uniqueKeywords.slice(0, 3).join(', ')}`
      strategy = 'Ask what they liked/disliked about alternatives and tailor your pitch accordingly.'
    }
  }

  return {
    mentions,
    insight,
    recommendedStrategy: strategy,
    competitorCount: uniqueKeywords.length,
  }
}
