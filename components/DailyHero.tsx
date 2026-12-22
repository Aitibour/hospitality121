'use client'

import { useEffect, useState } from 'react'
import HeroCarousel, { type HeroItem } from './HeroCarousel'

type Feed = { updatedAt: string; items: HeroItem[] }

export default function DailyHero({ initialFeed, fallbackItems }: { initialFeed: Feed; fallbackItems: HeroItem[] }) {
  const [feed, setFeed] = useState(initialFeed)
  useEffect(() => {
    const controller = new AbortController()
    let refreshTimer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const response = await fetch('/.netlify/functions/daily-hero', { signal: controller.signal, cache: 'no-cache' })
        if (!response.ok) throw new Error('Feed unavailable')
        const next: Feed = await response.json()
        if (Array.isArray(next.items) && next.items.length > 0 && Number.isFinite(Date.parse(next.updatedAt))) {
          const valid = next.items.filter(item => {
            if (item.rss === true) {
              if (/^[a-f0-9]{16}$/.test(item.slug) && item.href === '/content/' + item.slug) return true
              try {
                const url = new URL(item.href || '')
                return url.protocol === 'https:' && !/(^|[.])hospitalitynet[.]org$/i.test(url.hostname)
              } catch { return false }
            }
            if (/^[a-f0-9]{16}$/.test(item.slug) && item.href === `/news-brief/${item.slug}`) return true
            return /^[a-z0-9-]+$/.test(item.slug) && item.href === `/content/${item.slug}`
          }).slice(0, 8)
          if (valid.length) setFeed({ ...next, items: mergeHeroItems(valid, fallbackItems) })
        }
      } catch {
        // Re-evaluate snapshot age even when upstream feeds fail.
        if (!controller.signal.aborted) setFeed(current => ({ ...current, updatedAt: new Date().toISOString() }))
      }
      if (!controller.signal.aborted) {
        const now = new Date()
        const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
        refreshTimer = setTimeout(refresh, Math.min(3600000, midnight - +now + 1000))
      }
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(refreshTimer) }
  }, [fallbackItems])

  // Keep a full category-diverse archive selection available when RSS is sparse or down.
  const items = mergeHeroItems(feed.items, fallbackItems)
  return <HeroCarousel key={items.map(item => item.slug).join(',')} items={items} />
}

function mergeHeroItems(primary: HeroItem[], fallback: HeroItem[]) {
  const candidates = [...primary, ...fallback]
    .filter(item => item && item.slug && item.title && item.image)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || Number(b.rss === true) - Number(a.rss === true))
  const selected: HeroItem[] = []
  const categories = new Set<string>()
  const slugs = new Set<string>()
  const images = new Set<string>()
  const headlines: string[] = []
  const add = (item: HeroItem) => {
    if (selected.length >= 8 || slugs.has(item.slug) || images.has(item.image) || headlines.some(title => similarHeadline(title, item.title))) return false
    selected.push(item)
    slugs.add(item.slug)
    images.add(item.image)
    headlines.push(item.title)
    return true
  }
  for (const item of candidates) {
    const category = String(item.category || 'HOSPITALITY').trim().toUpperCase()
    if (categories.has(category)) continue
    if (add(item)) categories.add(category)
  }
  for (const item of candidates) add(item)
  return selected
}

function similarHeadline(left: string, right: string) {
  const words = (value: string) => new Set(value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(word => word.length > 3))
  const a = words(left), b = words(right)
  const overlap = [...a].filter(word => b.has(word)).length
  return overlap / Math.max(1, Math.min(a.size, b.size)) >= 0.8
}
