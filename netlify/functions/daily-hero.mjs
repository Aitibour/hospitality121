import { saveBrief } from '../lib/news-briefs.mjs'
import { combineHeroItems, loadDailyHero } from '../../scripts/lib/daily-hero.mjs'

let refreshInFlight

export default async function handler(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } })
  const origin = new URL(request.url).origin
  if (!/^https:\/\/(?:hospitality121\.com|[a-z0-9-]+\.netlify\.app)$/.test(origin)) return new Response(null, { status: 400 })

  if (!refreshInFlight) refreshInFlight = refreshFeed(origin).finally(() => { refreshInFlight = undefined })

  try {
    const feed = await refreshInFlight
    return json(feed, feed.items.length ? 200 : 503)
  } catch {
    return json({ updatedAt: new Date().toISOString(), items: [] }, 503)
  }
}

async function refreshFeed(origin) {
  const publishedPromise = fetch(`${origin}/hero-feed.json`, { signal: AbortSignal.timeout(10000) })
    .then(response => response.ok ? response.json() : { items: [] })
    .catch(() => ({ items: [] }))
  const rssPromise = loadDailyHero().catch(() => ({ updatedAt: new Date().toISOString(), items: [] }))
  const [published, rss] = await Promise.all([publishedPromise, rssPromise])
  const localItems = Array.isArray(published.items) ? published.items.filter(item =>
    /^[a-z0-9-]+$/.test(item.slug) && item.href === `/content/${item.slug}`
  ) : []
  const rssItems = Array.isArray(rss.items) ? rss.items.filter(item => {
    try { return item.rss === true && new URL(item.href || '').protocol === 'https:' } catch { return false }
  }) : []
  return {
    updatedAt: new Date().toISOString(),
    items: (await Promise.all(combineHeroItems(rssItems, localItems, 8).map(item => saveBrief(item)))).filter(Boolean),
  }
}

function json(feed, status) {
  const available = feed.items.length > 0
  return Response.json(feed, {
    status,
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': available ? 'public, durable, max-age=900' : 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
