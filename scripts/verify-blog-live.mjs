import fs from 'node:fs'
import matter from 'gray-matter'
import { isPublishedContent, publicationIssues } from '../lib/editorial-policy.mjs'
import { publicContentSlug } from '../lib/content-routing.mjs'

const slug = process.argv[2]
if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new Error('A valid published blog slug is required.')
const filename = `content/blog/${slug}.mdx`
const { data } = matter(fs.readFileSync(filename, 'utf8'))
const issues = publicationIssues(data)
if (!isPublishedContent(data) || issues.length) {
  throw new Error(`Blog article is not publication-ready: ${issues.join('; ')}`)
}

const siteUrl = (process.env.SITE_URL || 'https://hospitality121.com').replace(/\/$/, '')
const publicSlug = publicContentSlug('blog', slug)
const articleUrl = `${siteUrl}/content/${publicSlug}`
const article = await fetch(articleUrl, { signal: AbortSignal.timeout(30000) })
if (!article.ok) throw new Error(`Published article returned HTTP ${article.status}: ${articleUrl}`)
const html = await article.text()
const escapedTitle = String(data.title).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
if (!html.includes('<article') || (!html.includes(data.title) && !html.includes(escapedTitle))) {
  throw new Error('Live article page does not contain the expected article title.')
}
if (data.image) {
  const imageUrl = new URL(data.image, siteUrl)
  const image = await fetch(imageUrl, { method: 'HEAD', signal: AbortSignal.timeout(20000) })
  if (!image.ok) throw new Error(`Published article image returned HTTP ${image.status}`)
}
console.log(`Verified blog article and image live: ${articleUrl}`)
