import test from 'node:test'
import assert from 'node:assert/strict'
import { saveBrief } from '../../netlify/lib/news-briefs.mjs'
import { serveBrief } from '../../netlify/functions/news-brief.mjs'

const item = { slug: '1234567890abcdef', rss: true, href: 'https://www.hospitalitynet.org/news/story',
  title: 'Hotel & Travel', date: '2026-12-20', category: 'News', source: 'Example Newsroom', image: '/images/content/test.jpg', excerpt: 'Summary <script>unsafe()</script>' }

test('Hospitality Net cards lead to persistent, escaped local briefs', async () => {
  const data = new Map()
  const open = () => ({ setJSON: data.set.bind(data), get: data.get.bind(data) })
  const card = await saveBrief(item, open)
  assert.equal(card.href, '/news-brief/' + item.slug)
  const req = new Request('https://hospitality121.com' + card.href)
  const response = await serveBrief(req, { params: { slug: item.slug } }, open)
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.match(html, /Hotel &amp; Travel/)
  assert.match(html, /Summary &lt;script&gt;/)
  assert.match(html, /class="byline"/)
  assert.match(html, /class="hero"/)
  assert.match(html, /Explore Hospitality121/)
  assert.match(html, /Example Newsroom/)
  assert.doesNotMatch(html, /<script>alert/)
  assert.match(html, /Source: <a href="https:\/\/www\.hospitalitynet\.org\/news\/story"/)
  assert.equal((await serveBrief(req, { params: { slug: 'novacancy-asia-2026-technology-agenda' } }, open)).status, 404)
  const missingBrief = await serveBrief(req, { params: { slug: '1234567890abcdef' } }, () => ({ get: async () => null }))
  assert.equal(missingBrief.status, 404)
  assert.equal(await saveBrief(item, () => { throw Error('offline') }), null)
})
