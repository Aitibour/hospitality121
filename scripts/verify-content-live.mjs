import fs from 'node:fs'
import matter from 'gray-matter'
import { isPublishedContent, publicationIssues } from '../lib/editorial-policy.mjs'
import { publicContentSlug } from '../lib/content-routing.mjs'

const slug = process.argv[2]
if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new Error('A valid published content slug is required.')
const directories = ['news', 'blog', 'articles']
let file
let data
for (const directory of directories) {
  const candidate = `content/${directory}/${slug}.mdx`
  if (!fs.existsSync(candidate)) continue
  file = candidate
  data = matter(fs.readFileSync(candidate, 'utf8')).data
  break
}
if (!data || !isPublishedContent(data)) throw new Error(`No publishable content item found for ${slug}`)
const issues = publicationIssues(data)
if (issues.length) throw new Error(`Content publication checks failed: ${issues.join('; ')}`)

const siteUrl = (process.env.SITE_URL || 'https://hospitality121.com').replace(/\/$/, '')
const publicSlug = publicContentSlug(data.type, slug)
const articleUrl = `${siteUrl}/content/${publicSlug}`
const article = await fetch(articleUrl, { signal: AbortSignal.timeout(30000) })
if (!article.ok) throw new Error(`Live article returned HTTP ${article.status}: ${articleUrl}`)
const html = await article.text()
const escapedTitle = String(data.title).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;')
if (!html.includes('<article') || (!html.includes(data.title) && !html.includes(escapedTitle))) {
  throw new Error('Live article page does not contain the expected title.')
}
const homepageResponse = await fetch(`${siteUrl}/`, { signal: AbortSignal.timeout(30000) })
if (!homepageResponse.ok) throw new Error(`Live homepage returned HTTP ${homepageResponse.status}: ${siteUrl}/`)
const homepage = await homepageResponse.text()
if (!homepage.includes(data.title) && !homepage.includes(escapedTitle)) {
  throw new Error('Live homepage does not include the newly published article.')
}
if (data.image) {
  const image = await fetch(new URL(data.image, siteUrl), { method: 'HEAD', signal: AbortSignal.timeout(20000) })
  if (!image.ok) throw new Error(`Live article image returned HTTP ${image.status}`)
}
console.log(`Verified article and homepage listing: ${file} → ${articleUrl}`)
