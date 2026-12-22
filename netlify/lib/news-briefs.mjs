import { getStore } from '@netlify/blobs'

export const openBriefs = () => getStore({ name: 'news-briefs', consistency: 'strong' })

export async function saveBrief(item, open = openBriefs) {
  if (!item.rss) return item
  try {
    const host = new URL(item.href).hostname
    if (host !== 'hospitalitynet.org' && !host.endsWith('.hospitalitynet.org')) return item
    if (!item.excerpt?.trim() || !/^[a-f0-9]{16}$/.test(item.slug)) return null
    const { title, excerpt, date, category } = item
    await open().setJSON(item.slug, { title, excerpt, date, category })
    return { ...item, href: '/briefs/' + item.slug, readTime: 'News brief' }
  } catch {
    // Never advertise a page we could not persist.
    return null
  }
}
