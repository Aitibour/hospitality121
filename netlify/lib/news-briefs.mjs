import { getStore } from '@netlify/blobs'

export const openBriefs = () => getStore({ name: 'news-briefs', consistency: 'strong' })

export async function saveBrief(item, open = openBriefs) {
  if (!item.rss) return item
  try {
    const host = new URL(item.href).hostname
    if (host !== 'hospitalitynet.org' && !host.endsWith('.hospitalitynet.org')) return item
    if (!item.excerpt?.trim() || !/^[a-f0-9]{16}$/.test(item.slug)) return null
    const { title, excerpt, date, category, image, imageAlt, imageCaption, source } = item
    await open().setJSON(item.slug, { title, excerpt, date, category, image, imageAlt, imageCaption, source, sourceUrl: item.href })
    return { ...item, href: '/news-brief/' + item.slug, readTime: '2 min read', rss: false }
  } catch {
    return null
  }
}
