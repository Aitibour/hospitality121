import { openBriefs } from '../lib/news-briefs.mjs'

export const config = { path: '/briefs/:slug' }

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export default function handler(request, context) {
  return serveBrief(request, context, openBriefs)
}

export async function serveBrief(request, { params }, open) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
  const brief = /^[a-f0-9]{16}$/.test(params.slug)
    ? await open().get(params.slug, { type: 'json' }) : null
  if (!brief) return new Response('News brief not found', { status: 404 })
  const { title, excerpt, category, date } = brief
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | Hospitality121</title>
<link rel="canonical" href="https://hospitality121.com/briefs/${params.slug}">
<style>
body{margin:0;color:#142739;background:#fffdfa;font:1.2rem/1.7 system-ui}
header{background:#112337;padding:1rem 6%;font-size:1.5rem;font-weight:800}
header a{color:white;text-decoration:none}span{color:#ebba56}
article{max-width:42rem;margin:6vh auto;padding:0 6%;overflow-wrap:anywhere}
h1{font: bold clamp(2rem,5vw,3rem)/1.12 Georgia,serif;margin:.5em 0}
small,footer{font-size:.92rem;color:#526174}footer{border-top:1px solid #ccc;padding:1rem 0;margin:2rem 0}
a{color:#155471}
</style></head><body><header><a href="/">Hospitality<span>121</span></a></header>
<main><article><small>NEWS BRIEF · ${escape(category)} · ${escape(date.slice(0,10))}</small>
<h1>${escape(title)}</h1><p>${escape(excerpt)}</p>
<footer>Source · Hospitality Net</footer><a href="/">← More Hospitality121 stories</a>
</article></main></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=900' } })
}
