import type { MetadataRoute } from 'next'
import { getAllContent } from '@/lib/content'
import { CATEGORIES } from '@/lib/categories'
import { TECH_TOPICS } from '@/lib/technology-topics'
import { SUSTAINABILITY_TOPICS } from '@/lib/sustainability-topics'
import { DIAMOND_PILLARS, GEO_AUTHORITY_PAGES } from '@/lib/diamond-seo'
import { getAllAuthors } from '@/lib/authors'

export const dynamic = 'force-static'

const BASE = (process.env.NEXT_PUBLIC_BASE_URL || 'https://hospitality121.com').replace(/\/$/, '')

function dedupeRoutes(routes: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const seen = new Set<string>()
  return routes.filter(route => {
    if (seen.has(route.url)) return false
    seen.add(route.url)
    return true
  })
}

export default function sitemap(): MetadataRoute.Sitemap {
  const all = getAllContent()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE,                          changeFrequency: 'daily',   priority: 1.0 },
    { url: `${BASE}/news`,                changeFrequency: 'daily',   priority: 0.9 },
    { url: `${BASE}/insights`,            changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/podcasts`,            changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/blog`,                changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/events`,              changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${BASE}/interviews`,          changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/technology`,          changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/sustainability`,      changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/collaborate`,         changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/media`,               changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/subscribe`,           changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/advertise`,           changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/resources`,           changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/about`,               changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/contact`,             changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/privacy`,             changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${BASE}/editorial-standards`, changeFrequency: 'yearly',  priority: 0.5 },
  ]

  const categoryRoutes: MetadataRoute.Sitemap = Object.keys(CATEGORIES).map(slug => ({
    url: `${BASE}/category/${slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const contentRoutes: MetadataRoute.Sitemap = all.map(item => ({
    url: `${BASE}/content/${item.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
    lastModified: new Date(item.date),
  }))

  const publishedAuthorNames = new Set(
    all
      .filter(i => i.type === 'article' || i.type === 'news' || i.type === 'blog')
      .map(i => ('author' in i ? i.author : ''))
      .filter(Boolean)
  )

  // Only include author URLs backed by a real author profile. Unknown bylines
  // remain valid on their article pages, but must not create sitemap 404s.
  const authorRoutes: MetadataRoute.Sitemap = getAllAuthors()
    .filter(author => publishedAuthorNames.has(author.name))
    .map(author => ({
      url: `${BASE}/author/${author.slug}`,
      changeFrequency: 'monthly',
      priority: 0.5,
    }))

  const techTopicRoutes: MetadataRoute.Sitemap = TECH_TOPICS.map(t => ({
    url: `${BASE}/technology/${t.slug}`,
    changeFrequency: 'weekly',
    priority: t.slug === 'ai' || t.slug === 'pms-pos' || t.slug === 'cybersecurity' ? 0.85 : 0.8,
  }))

  const sustainabilityTopicRoutes: MetadataRoute.Sitemap = SUSTAINABILITY_TOPICS.map(t => ({
    url: `${BASE}/sustainability/${t.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const diamondPillarRoutes: MetadataRoute.Sitemap = DIAMOND_PILLARS
    .filter(p => !staticRoutes.some(route => route.url === `${BASE}${p.href}`) && !techTopicRoutes.some(route => route.url === `${BASE}${p.href}`))
    .map(p => ({
      url: `${BASE}${p.href}`,
      changeFrequency: 'weekly',
      priority: 0.85,
    }))

  const geoRoutes: MetadataRoute.Sitemap = GEO_AUTHORITY_PAGES.map(page => ({
    url: `${BASE}${page.href}`,
    changeFrequency: 'monthly',
    priority: 0.65,
  }))

  return dedupeRoutes([
    ...staticRoutes,
    ...categoryRoutes,
    ...contentRoutes,
    ...authorRoutes,
    ...techTopicRoutes,
    ...sustainabilityTopicRoutes,
    ...diamondPillarRoutes,
    ...geoRoutes,
  ])
}
