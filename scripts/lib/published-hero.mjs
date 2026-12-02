import { classifyHeroTopic, similarStory } from './daily-hero.mjs'
import { newestArticleFirst } from './latest-articles.mjs'

/** Only locally published articles can become hero destinations. RSS is discovery, not a destination. */
export function selectPublishedHeroItems(content, now = new Date()) {
  const candidates = [], images = new Set(), slugs = new Set()
  for (const item of [...content].sort(newestArticleFirst)) {
    const topic = classifyHeroTopic(`${item.title} ${item.category} ${item.description || ''}`)
    if (!['news', 'blog', 'article'].includes(item.type)) continue
    if (!['photograph', 'editorial-illustration'].includes(item.imageType) || !item.imageCredit || !item.imageLicense || !/^https:\/\//.test(item.imageSource || '')) continue
    if (!/^[a-z0-9-]+$/.test(item.slug) || !item.image?.startsWith('/images/')) continue
    if (!Number.isFinite(Date.parse(item.date)) || Date.parse(item.date) > +now) continue
    if (slugs.has(item.slug) || images.has(item.image) || candidates.some(other => similarStory(other.title, item.title))) continue
    slugs.add(item.slug)
    images.add(item.image)
    const category = topic || String(item.category || 'HOSPITALITY').trim().toUpperCase()
    candidates.push({ ...item, category, href: `/content/${item.slug}`, rss: false, heroCategory: category })
  }

  // Keep one recent story from each category before using a second story from
  // any category. This prevents a run of technology-only articles dominating
  // the first screen when the archive has broader coverage.
  const selected = []
  const selectedSlugs = new Set()
  const selectedImages = new Set()
  const add = item => {
    if (selected.length >= 8 || selectedSlugs.has(item.slug) || selectedImages.has(item.image)) return
    selected.push(item)
    selectedSlugs.add(item.slug)
    selectedImages.add(item.image)
  }
  const categories = new Set()
  for (const item of candidates) {
    if (categories.has(item.heroCategory)) continue
    categories.add(item.heroCategory)
    add(item)
  }
  for (const item of candidates) add(item)
  return selected.map(({ heroCategory, ...item }) => item)
}
