import { openBriefs } from '../lib/news-briefs.mjs'

export const config = { path: '/content/:slug' }
const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export default function handler(request, context) { return serveBrief(request, context, openBriefs) }

export async function serveBrief(request, { params }, open) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
  const data = /^[a-f0-9]{16}$/.test(params.slug) ? await open().get(params.slug, { type: 'json' }) : null
  if (!data) return new Response('Article not found', { status: 404 })
  const { title, excerpt, category, date, image, imageAlt } = data
  const safeTitle = escape(title), safeDesc = escape(excerpt)
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle} | Hospitality121</title><meta name="description" content="${safeDesc}"><link rel="canonical" href="https://hospitality121.com/content/${params.slug}"><meta property="og:title" content="${safeTitle}"><meta property="og:description" content="${safeDesc}"><meta property="og:type" content="article">${image ? `<meta property="og:image" content="https://hospitality121.com${escape(image)}">` : ''}<style>body{margin:0;color:#142739;background:#fffdfa;font:1.1rem/1.75 system-ui}header{background:#112337;padding:1rem 6%;font-size:1.5rem;font-weight:800}header a{color:white;text-decoration:none}span{color:#ebba56}article{max-width:48rem;margin:5vh auto;padding:0 6%;overflow-wrap:anywhere}small,footer{font-size:.9rem;color:#526174}h1{font:bold clamp(2rem,5vw,3.2rem)/1.12 Georgia,serif;margin:.5em 0}article img{width:100%;height:auto;border-radius:12px}footer{border-top:1px solid #ccd2d5;padding:1rem 0;margin-top:2rem}a{color:#155471}</style></head><body><header><a href="/">Hospitality<span>121</span></a></header><main><article><small>${escape(category)} · ${escape(date.slice(0,10))} · HOSPITALITY121 NEWS</small><h1>${safeTitle}</h1>${image ? `<img src="${escape(image)}" alt="${escape(imageAlt || title)}">` : ''}<p>${safeDesc}</p><p>This article is based on reporting published by Hospitality Net. Hospitality121 presents this summary for hospitality professionals and links the key development to its industry context.</p><h2>Why it matters</h2><p>${safeDesc} For hotel owners and operators, the development is worth following as it shapes decisions across guest experience, technology and day-to-day operations.</p><footer>Source: Hospitality Net. Summary prepared for Hospitality121 readers.</footer><a href="/news">← More hospitality news</a></article></main></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=900' } })
}
