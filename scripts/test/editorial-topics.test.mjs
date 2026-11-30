import fs from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classifyEditorialTopic, EDITORIAL_TOPICS } from '../lib/editorial-topics.mjs'
import { buildSeoLinks } from '../lib/seo-links.mjs'

test('article topic lanes resolve to main-menu routes and matching internal links', () => {
  const nav = fs.readFileSync('components/Navbar.tsx', 'utf8')
  const topicSource = fs.readFileSync('scripts/lib/editorial-topics.mjs', 'utf8')
  for (const topic of EDITORIAL_TOPICS) {
    assert.ok(topicSource.includes(`path: '${topic.path}'`), `${topic.key} has an explicit menu route`)
    assert.ok(nav.includes(`href: '${topic.path}'`), `${topic.key} route exists in main navigation`)
    assert.ok(buildSeoLinks({ contentType: 'blog', title: 'Article', category: 'TRENDS', topicPath: topic.path }).includes(`https://hospitality121.com${topic.path}`))
  }
})

test('source topics select different sections instead of forcing every article to technology', () => {
  assert.equal(classifyEditorialTopic({ title: 'Hotel hiring and workforce retention' }).path, '/hospitality-recruitment')
  assert.equal(classifyEditorialTopic({ title: 'Cybersecurity and ransomware risks at hotels' }).path, '/technology/cybersecurity')
  assert.equal(classifyEditorialTopic({ title: 'Hotel carbon reporting and ESG disclosures' }).path, '/sustainability/esg-reporting')
})
