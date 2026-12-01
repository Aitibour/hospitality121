import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { isPublishedContent } from '../lib/editorial-policy.mjs'

const now = Date.now()
const latest = ['news', 'blog', 'articles'].flatMap(directory => {
  const folder = path.join('content', directory)
  if (!fs.existsSync(folder)) return []
  return fs.readdirSync(folder).filter(file => file.endsWith('.mdx')).flatMap(file => {
    const slug = file.slice(0, -4)
    const { data } = matter(fs.readFileSync(path.join(folder, file), 'utf8'))
    const publishedAt = Date.parse(data.date)
    if (!isPublishedContent(data) || !Number.isFinite(publishedAt) || publishedAt > now) return []
    return [{ slug, publishedAt, cloudPublishedAt: Date.parse(data.cloudPublishedAt) || 0 }]
  })
}).sort((a, b) => b.publishedAt - a.publishedAt || b.cloudPublishedAt - a.cloudPublishedAt)

if (!latest.length) throw new Error('No published article is available for live verification.')
console.log(latest[0].slug)
