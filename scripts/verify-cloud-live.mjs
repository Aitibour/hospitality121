import fs from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'
const local = JSON.parse(await fs.readFile('out/hero-feed.json', 'utf8'))
const response = await fetch('https://hospitality121.com/hero-feed.json')
assert.equal(response.status, 200)
const live = await response.json()
assert.equal(live.items[0].slug, local.items[0].slug)
const item = live.items[0]
assert.equal(item.href, `/content/${item.slug}`)
const article = await fetch(`https://hospitality121.com${item.href}`)
assert.equal(article.status, 200)
const html = await article.text()
assert(html.includes('<article'))
assert(html.includes(`https://hospitality121.com${item.href}`))
const image = await fetch(`https://hospitality121.com${item.image}`)
assert.equal(image.status, 200)
await fs.writeFile('reports/deployments/cloud-live-check.json', JSON.stringify({ checkedAt: new Date().toISOString(), slug: item.slug, articleStatus: article.status, imageStatus: image.status, firstHeroItem: true }, null, 2))
console.log(`Live article and hero verified: ${item.href}`)
const publishedSlug = process.argv[2]
if (publishedSlug) {
  if (!/^[a-z0-9-]+$/.test(publishedSlug)) throw new Error('Invalid published article slug')
  const published = await fetch(`https://hospitality121.com/content/${publishedSlug}`)
  assert.equal(published.status, 200)
  const publishedHtml = await published.text()
  assert(publishedHtml.includes('<article'), `Published story route is unavailable: ${publishedSlug}`)
  assert(publishedHtml.includes(`https://hospitality121.com/content/${publishedSlug}`), `Published story canonical is missing: ${publishedSlug}`)
  const doc = new JSDOM(publishedHtml).window.document
  const canonical = 'https://hospitality121.com/content/' + publishedSlug
  assert.equal(published.url, canonical)
  assert.equal(doc.querySelector('link[rel="canonical"]')?.href, canonical)
  assert(doc.querySelector('article h1, main h1')?.textContent.trim())
  assert(doc.querySelector('meta[name="description"]')?.content)
  assert([...doc.querySelectorAll('script[type="application/ld+json"]')].some(el => el.textContent.includes('NewsArticle')))
  const hero = doc.querySelector('meta[property="og:image"]')?.content
  assert(hero && new URL(hero).origin === 'https://hospitality121.com')
  assert([...doc.images].some(img => decodeURIComponent(img.src).includes(new URL(hero).pathname)))
  const photo = await fetch(hero)
  assert(photo.ok && photo.headers.get('content-type')?.startsWith('image/'))
  console.log(`Cloud editorial article route verified: /content/${publishedSlug}`)
}
