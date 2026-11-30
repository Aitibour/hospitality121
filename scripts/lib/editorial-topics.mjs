/** Topic lanes point generated articles to real sections in the main navigation. */
export const EDITORIAL_TOPICS = [
  { key: 'hospitality-trends', label: 'Hospitality Trends', path: '/hospitality-trends', terms: ['trend', 'forecast', 'outlook', 'demand', 'travel', 'market', 'booking', 'growth'] },
  { key: 'hospitality-leadership', label: 'Hospitality Leadership', path: '/hospitality-leadership', terms: ['leadership', 'ceo', 'executive', 'management', 'strategy', 'owner', 'investment'] },
  { key: 'hospitality-recruitment', label: 'Hospitality Recruitment', path: '/hospitality-recruitment', terms: ['recruit', 'hiring', 'career', 'job', 'workforce', 'staff', 'retention', 'talent'] },
  { key: 'hotel-operations', label: 'Hotel Operations', path: '/hotel-operations', terms: ['operation', 'housekeeping', 'service', 'labor', 'labour', 'maintenance', 'food and beverage', 'restaurant'] },
  { key: 'guest-experience', label: 'Guest Experience', path: '/guest-experience', terms: ['guest', 'experience', 'loyalty', 'personalization', 'personalisation', 'check-in', 'wellness'] },
  { key: 'luxury-hospitality', label: 'Luxury Hospitality', path: '/luxury-hospitality', terms: ['luxury', 'resort', 'premium', 'suite', 'high-end', 'wellness'] },
  { key: 'sustainable-operations', label: 'Sustainable Operations', path: '/sustainability/sustainable-operations', terms: ['sustainability', 'sustainable operations', 'energy efficiency', 'water use', 'food waste', 'climate'] },
  { key: 'smart-operations', label: 'Smart Operations', path: '/sustainability/smart-operations', terms: ['smart operations', 'iot', 'internet of things', 'building management', 'energy management', 'connected operations'] },
  { key: 'green-technologies', label: 'Green Technologies', path: '/sustainability/green-technologies', terms: ['green technology', 'solar', 'renewable', 'ev charging', 'electrification', 'decarbonisation', 'decarbonization'] },
  { key: 'esg-reporting', label: 'ESG & Future Travel', path: '/sustainability/esg-reporting', terms: ['esg', 'scope 3', 'carbon', 'emissions reporting', 'climate reporting', 'sustainable travel'] },
  { key: 'hospitality-ai', label: 'Hospitality AI', path: '/technology/ai', terms: ['ai', 'artificial intelligence', 'machine learning', 'generative', 'automation', 'chatbot'] },
  { key: 'pms-pos', label: 'PMS & POS Systems', path: '/technology/pms-pos', terms: ['pms', 'pos', 'property management', 'point of sale', 'booking engine', 'reservation system'] },
  { key: 'key-systems', label: 'Key & Mobile Key', path: '/technology/key-systems', terms: ['mobile key', 'keyless', 'rfid', 'access control', 'digital key'] },
  { key: 'iptv-signage', label: 'IPTV & Signage', path: '/technology/iptv-signage', terms: ['iptv', 'digital signage', 'in-room entertainment', 'guest room tv'] },
  { key: 'cybersecurity', label: 'Cybersecurity', path: '/technology/cybersecurity', terms: ['cyber', 'security', 'data breach', 'privacy', 'ransomware', 'phishing'] },
  { key: 'smart-hotels', label: 'Smart Hotels', path: '/technology/smart-hotels', terms: ['smart hotel', 'internet of things', 'iot', 'connected room', 'building management', 'sensor'] },
  { key: 'revenue-management', label: 'Revenue Management', path: '/technology/revenue-management', terms: ['revenue management', 'pricing', 'rate strategy', 'yield management', 'demand forecasting'] },
  { key: 'technology-companies', label: 'Tech Companies', path: '/technology/companies', terms: ['vendor', 'startup', 'technology company', 'software provider', 'funding', 'acquisition'] },
  { key: 'technology-events', label: 'Tech Events', path: '/technology/events', terms: ['hitec', 'hotel technology show', 'hospitality technology conference', 'tech event'] },
  { key: 'hospitality-technology', label: 'Hospitality Technology', path: '/technology', terms: ['technology', 'digital', 'software', 'cloud', 'platform', 'integration', 'mobile key'] },
  { key: 'hospitality-events', label: 'Events & Conferences', path: '/events', terms: ['conference', 'summit', 'trade show', 'industry event', 'convention'] },
  { key: 'hospitality-interviews', label: 'Interviews', path: '/interviews', terms: ['interview', 'appointed', 'named ceo', 'leadership profile'] },
]

const DEFAULT_TOPIC = EDITORIAL_TOPICS[0]

/** Select the best-fitting menu section from source text. Ties use declared order. */
export function classifyEditorialTopic(article) {
  const text = `${article.title || ''} ${article.excerpt || ''} ${article.source || ''}`.toLowerCase()
  let winner = DEFAULT_TOPIC
  let winnerScore = 0
  for (const topic of EDITORIAL_TOPICS) {
    const score = topic.terms.reduce((total, term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
      return total + (new RegExp(`\\b${escaped}\\b`, 'i').test(text) ? 1 : 0)
    }, 0)
    if (score > winnerScore) {
      winner = topic
      winnerScore = score
    }
  }
  return winner
}
