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
  // RSS candidates enter through cloud-editorial only after an article is published.
  const response = await fetch(`${origin}/hero-feed.json`, {
    signal: AbortSignal.timeout(10000),
    redirect: 'error',
  })
  if (!response.ok) throw new Error('Published feed unavailable')
  const published = await response.json()
  const items = published.items.filter(item =>
    item && !item.rss && typeof item.slug === 'string' &&
    /^[a-z0-9-]+$/.test(item.slug) && item.href === `/content/${item.slug}`
  ).slice(0, 8)
  return { updatedAt: new Date().toISOString(), items }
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
