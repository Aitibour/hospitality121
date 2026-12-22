import { createHash } from 'node:crypto'
import { isPublicHttpsUrl } from '../../lib/editorial-policy.mjs'
import { FEEDS, fetchAllArticles } from './rss.mjs'
import { isAllowedRegionalArticle } from './content-quality.mjs'

const DAY = 86400000
// Use the industry, travel-business and official hotel-brand feeds so the hero
// can surface current reporting across more than just hotel technology.
export const HERO_FEEDS = FEEDS
const TOPICS = [
  ['HOTEL OPENINGS', /\b(opening\w*|opens|reopen\w*|debut\w*|new hotel|new resort|hotel development|hotel expansion|renovation\w*)\b/i],
  ['HOTEL LEADERSHIP', /\b(appoint\w*|named (?:as )?(?:ceo|chief|general manager)|leadership|promot\w*|chief executive|executive change)\b/i],
  ['HOSPITALITY SUSTAINABILITY', /\b(sustainab\w*|decarbon\w*|energy efficiency|carbon footprint|renewable|emissions|climate)\b/i],
  ['HOTEL FINANCE & DEALS', /\b(fintech|acquir\w*|acquisition|funding|investment|investor|capital|merger|deal)\b/i],
  ['HOTEL REVENUE', /\b(revenue|rate strategy|pricing|cancel.and.rebook|profitability|profit)\b/i],
  ['GUEST LOYALTY', /\b(loyalty|loyalist|advisor program|rewards program)\b/i],
  ['GUEST REPUTATION', /\b(review\w*|reputation|guest feedback|guest satisfaction|award\w*)\b/i],
  ['GUEST EXPERIENCE', /\b(guest experience|guest journey|wellness|personalization|personalisation|service quality|key card)\b/i],
  ['CYBERSECURITY', /\b(cyber\w*|ransomware|phishing|data breach|data privacy|data protection|ciso|pci dss|zero trust|certificate|revocation|compromise|vulnerabilit\w*|malware)\b/i],
  ['AI', /\b(ai|artificial intelligence|machine learning|agentic|chatbot\w*|robot\w*)\b/i],
  ['HOTEL OPERATIONS', /\b(operational design|operations|workflow\w*|pms|pos|property management system|cloudbeds|mews|check.in|guest messaging|housekeeping|front desk|payment\w*|phone dock|guest tablet|smart hotel)\b/i],
  ['HOSPITALITY TECHNOLOGY', /\b(technolog\w*|hotel tech|software|digital|automation|integration\w*|iot|mobile key|connectivity|platform)\b/i],
]

// Topic-specific editorial photographs, never random branding banners.
export const TOPIC_IMAGES = {
  CYBERSECURITY: ['hero-cybersecurity', 'hotel-data-privacy-strategy'],
  AI: ['hero-ai-orchestration', 'auto-ai-powered-front-desk', 'ai-in-guest-experience'],
  'HOTEL OPERATIONS': ['hero-hotel-operations', 'contactless-checkin-standard', 'smart-room-technology-2026'],
  'HOSPITALITY TECHNOLOGY': ['hospitality-tech-funding-2026', 'hotel-tech-investment-2026'],
  'HOTEL FINANCE & DEALS': ['auto-apac-hotel-deals', 'canadian-hotel-investment-2026', 'tokenized-hotel-investment-2026'],
  'HOTEL REVENUE': ['ai-revenue-management-2026', 'revenue-management-strategies', 'auto-revenue-management-shift'],
  'GUEST LOYALTY': ['future-of-hotel-loyalty', 'hotel-loyalty-evolution', 'auto-marriott-loyalty-income'],
  'GUEST REPUTATION': ['auto-european-hotel-awards', 'auto-hotel-content-accuracy'],
  'GUEST EXPERIENCE': ['architecture-guest-experience', 'auto-boutique-hotel-experience', 'hotel-photography-conversion'],
  'HOTEL OPENINGS': ['middle-east-hotel-pipeline-2026', 'auto-choice-hotels-expansion', 'auto-portugal-hotel-expansion'],
  'HOTEL LEADERSHIP': ['morning-briefing-hotel-gm', 'auto-luxury-hotel-leadership', 'andre-merritt-hotel-brands'],
  'HOSPITALITY SUSTAINABILITY': ['sustainable-hotels-2026', 'net-zero-hotels-2026', 'green-hotel-certification-demand'],
}

export function classifyHeroTopic(text) {
  return TOPICS.find(([, pattern]) => pattern.test(text))?.[0] ?? null
}

export function canonicalUrl(value) {
  try {
    const url = new URL(value)
    if (!isPublicHttpsUrl(value)) return null
    url.hash = ''
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid)/i.test(key)) url.searchParams.delete(key)
    }
    return url.href.replace(/\/$/, '')
  } catch { return null }
}

function words(title) {
  return new Set(title.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(word => word.length > 3))
}

export function similarStory(a, b) {
  const left = words(a)
  const right = words(b)
  const overlap = [...left].filter(word => right.has(word)).length
  return overlap / Math.max(1, Math.min(left.size, right.size)) >= 0.8
}

/** Select genuinely recent stories; reserve space for each available technology topic. */
export function selectHeroArticles(articles, now = new Date()) {
  const unique = []
  const urls = new Set()
  for (const article of [...articles].sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate))) {
    const date = +new Date(article.pubDate)
    const url = canonicalUrl(article.url)
    const topic = article.source === 'Retail & Hospitality ISAC' ? 'CYBERSECURITY' : classifyHeroTopic(`${article.title} ${article.excerpt || ''} ${article.category || ''}`)
    if (!isAllowedRegionalArticle(article)) continue
    // Multi-story roundups obscure the technology subject in a one-line headline.
    if (article.title.length > 130) continue
    if (!url || !topic || !Number.isFinite(date) || date > +now || date < +now - 7 * DAY) continue
    if (!/\b(hotel\w*|hospitality|resort\w*|lodging|hotelier\w*)\b/i.test(`${article.title} ${article.excerpt || ''} ${article.source || ''}`)) continue
    if (urls.has(url) || unique.some(item => similarStory(item.title, article.title))) continue
    urls.add(url)
    unique.push({ ...article, url, topic })
  }
  const selected = TOPICS.flatMap(([topic]) => unique.find(item => item.topic === topic) || [])
  for (const item of unique) {
    if (selected.length >= 8) break
    if (!selected.includes(item)) selected.push(item)
  }
  return selected.sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate))
}

export function toHeroItems(articles) {
  const usedImages = new Set()
  return articles.flatMap(article => {
    // Prefer a publisher-supplied image; otherwise use a distinct topical editorial photo.
    const supplied = canonicalUrl(article.image || '')
    const contextual = /check.in|guest journey|front desk|guest messaging/i.test(article.title) ? '/images/content/hero-hotel-operations.jpg' : null
    const choices = [supplied, contextual, ...(TOPIC_IMAGES[article.topic] || []).map(name => `/images/content/${name}.jpg`)].filter(Boolean)
    const image = choices.find(candidate => !usedImages.has(candidate.split('?')[0]))
    if (!image) return []
    usedImages.add(image.split('?')[0])
    return [{
      type: /** @type {const} */ ('news'),
      slug: createHash('sha256').update(article.url).digest('hex').slice(0, 16),
      title: article.title, category: article.topic, date: new Date(article.pubDate).toISOString(),
      excerpt: article.excerpt,
      author: article.source, authorAvatar: '/images/Logo.png', image,
      imageAlt: image === supplied ? '' : `${article.topic.toLowerCase()} topic illustration`,
      imageCaption: image === supplied ? `Image supplied in ${article.source}'s RSS feed.` : image.includes('/hero-') ? 'AI-generated topic illustration; does not depict the reported event.' : 'Topic illustration; does not depict the reported event.',
      featured: false, readTime: 'Read at source', href: article.url, rss: true,
    }]
  })
}

export async function loadDailyHero(now = new Date()) {
  const articles = await fetchAllArticles({ maxAgeHours: 168, feeds: HERO_FEEDS, timeoutMs: 7000 })
  return { updatedAt: now.toISOString(), items: toHeroItems(selectHeroArticles(articles, now)) }
}

/** Prefer current RSS coverage, then fill category gaps from published local stories. */
export function combineHeroItems(rssItems, publishedItems, limit = 8) {
  const normalize = item => {
    const topic = classifyHeroTopic(`${item.title || ''} ${item.category || ''} ${item.description || ''}`)
    const category = topic || String(item.category || 'HOSPITALITY').trim().toUpperCase()
    const local = item.rss !== true
    return {
      ...item,
      category,
      href: local ? `/content/${item.slug}` : canonicalUrl(item.href || item.url),
      rss: !local,
    }
  }
  // A full Hospitality121 article is the preferred destination when a current
  // RSS headline covers the same story; keep RSS-only stories as local briefs.
  const unmatchedRssItems = rssItems.filter(rss => !publishedItems.some(item => similarStory(item.title || '', rss.title || '')))
  const candidates = [...unmatchedRssItems.map(normalize), ...publishedItems.map(normalize)]
    .filter(item => item.href && item.title && item.slug && item.image)
    .sort((a, b) => Date.parse(b.date || b.pubDate) - Date.parse(a.date || a.pubDate) || Number(b.rss) - Number(a.rss))
  const selected = [], categories = new Set(), slugs = new Set(), images = new Set(), titles = []
  const add = item => {
    if (selected.length >= limit || slugs.has(item.slug) || images.has(item.image) || titles.some(title => similarStory(title, item.title))) return
    selected.push(item)
    slugs.add(item.slug)
    images.add(item.image)
    titles.push(item.title)
  }
  for (const item of candidates) {
    if (categories.has(item.category)) continue
    const count = selected.length
    add(item)
    if (selected.length > count) categories.add(item.category)
  }
  for (const item of candidates) add(item)
  return selected
}

export function secondsUntilTomorrow(now = new Date()) {
  return Math.max(1, Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - +now) / 1000))
}
