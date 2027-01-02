'use client'

import { useEffect, useState } from 'react'

function validCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null
}

const requests = new Map<string, Promise<number | null>>()
function readCount(slug: string) {
  if (!requests.has(slug)) {
    requests.set(slug, fetch(`/h121-api/article-views?slugs=${encodeURIComponent(slug)}`)
      .then(async response => response.ok ? validCount((await response.json()).counts?.[slug]) : null)
      .catch(() => null))
  }
  return requests.get(slug)!
}

export default function ArticleViews({ slug, record = false }: { slug: string; record?: boolean }) {
  const [views, setViews] = useState<number | null>(null)
  useEffect(() => {
    let active = true
    const initial = readCount(slug)
    void initial.then(count => { if (active && requests.get(slug) === initial) setViews(count) })
    const timer = record ? setTimeout(async () => {
      if (document.visibilityState !== 'visible' || /bot|crawler|spider/i.test(navigator.userAgent)) return
      const key = `h121-view:${slug}`
      let session: string
      try {
        session = sessionStorage.getItem(key) || crypto.randomUUID()
        sessionStorage.setItem(key, session)
      } catch { return }
      try {
        const response = await fetch('/h121-api/article-views', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, session }) })
        if (!response.ok) return
        const count = validCount((await response.json()).counts?.[slug])
        if (count === null) return
        requests.set(slug, Promise.resolve(count))
        if (active) setViews(count)
      } catch { /* Keep the last real count on network failure. */ }
    }, 5000) : undefined
    return () => { active = false; clearTimeout(timer) }
  }, [slug, record])
  const description = 'Article sessions since 29 October 2026. Counted once per browser session after five seconds. A view does not confirm a completed read or a unique reader.'
  return <span className="text-xs" title={description}>{views === null ? 'Views unavailable' : `${views.toLocaleString('en-US')} ${views === 1 ? 'view' : 'views'}`}</span>
}
