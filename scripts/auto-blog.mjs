import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchAllArticles } from './lib/rss.mjs'
import matter from 'gray-matter'
import { publicContentSlug } from '../lib/content-routing.mjs'
import { generatePost, reviewBlogSourceSupport } from './lib/groq.mjs'
import { fetchImage } from './lib/unsplash.mjs'
import { calcReadTime, generateSlug, renderMdx } from './lib/mdx.mjs'
import { commitAndPush } from './lib/publish.mjs'
import { buildSeoLinks } from './lib/seo-links.mjs'
import { collectExistingKeywordSets, collectExistingSourceUrls, collectExistingTitles, countGeneratedToday, loadSeen, saveSeen, todayIso } from './lib/content-history.mjs'
import { isHospitalitySource, validateHumanizedPost } from './lib/content-quality.mjs'
import { classifyEditorialTopic } from './lib/editorial-topics.mjs'
import { isEditorialServiceFailure } from './lib/editorial-models.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TRACKER_PATH = path.join(__dirname, 'seen-articles.json')
const DAILY_BLOG_LIMIT = 1
const EDITORIAL_FORMATS = [
  'articles-and-editorials',
  'hospitality-news-analysis',
  'events-and-conferences',
  'podcast-style-insight',
  'executive-interview-angle',
  'leadership',
  'hotel-operations',
  'recruitment-and-workforce',
  'guest-experience',
  'luxury-hospitality',
  'sustainability',
  'hospitality-technology',
]

async function main() {
  console.log('Auto-blog pipeline starting...')

  if (process.env.GITHUB_ACTIONS === 'true') {
    const pending = await findUndeployedGeneratedBlog()
    if (pending) {
      console.log(`Recovering production deployment for existing article: ${pending.slug}`)
      writeWorkflowOutput(pending.slug)
      return
    }
  }

  if (countGeneratedToday('blog') >= DAILY_BLOG_LIMIT) {
    console.log(`Blog daily quota reached (${DAILY_BLOG_LIMIT} posts). Exiting cleanly.`)
    process.exit(0)
  }

  // 1. Fetch all RSS feeds from the last 24 hours.
  const articles = await fetchAllArticles()
  console.log(`Fetched ${articles.length} recent articles from feeds`)

  // 2. Skip already-processed articles across both Blog and News.
  const seen = loadSeen(TRACKER_PATH)
  const existingSources = collectExistingSourceUrls()
  const unseen = articles
    .filter(a => !seen.includes(a.url) && !existingSources.has(a.url))
    .filter(isHospitalitySource)

  if (unseen.length === 0) {
    console.log('No new hospitality articles found. Exiting cleanly.')
    process.exit(0)
  }

  const existingTitles = collectExistingTitles()
  const existingKeywordSets = collectExistingKeywordSets()
  const targetFormat = EDITORIAL_FORMATS[(new Date().getHours() + countGeneratedToday('blog')) % EDITORIAL_FORMATS.length]
  let post
  let article
  let topic

  const shuffled = unseen.sort(() => Math.random() - 0.5)
  for (const candidate of shuffled.slice(0, 8)) {
    console.log(`Evaluating: "${candidate.title}" from ${candidate.source}`)
    topic = classifyEditorialTopic(candidate)
    console.log(`Topic lane: ${topic.label} (${topic.path})`)

    let feedback = ''
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        post = await generatePost(candidate, { existingTitles, existingKeywordSets, targetFormat, topic, feedback })
        const issues = validateHumanizedPost(post, existingTitles, existingKeywordSets)
        if (issues.length > 0) {
          throw new Error(`quality gate failed: ${issues.join('; ')}`)
        }
        await reviewBlogSourceSupport(candidate, post)
        article = candidate
        console.log(`Groq generated: "${post.titleEn}"`)
        break
      } catch (err) {
        if (isEditorialServiceFailure(err) || /No approved .* model is available/.test(err.message)) throw err
        console.error(`Groq attempt ${attempt} failed: ${err.message}`)
        feedback = err.message
        if (attempt === 2) seen.push(candidate.url)
      }
    }

    if (post && article) break
  }

  if (!post || !article) {
    saveSeen(TRACKER_PATH, seen)
    console.log('No article passed uniqueness and quality gates. Exiting cleanly.')
    process.exit(0)
  }

  // 4. Sanitize slug from Groq output, check for collision.
  let slug = post.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '') || generateSlug(post.titleEn)

  if (fs.existsSync(path.join(process.cwd(), 'content', 'blog', `${slug}.mdx`))) {
    slug = `${slug}-${Date.now()}`
  }

  // 5. Download hero image.
  const image = await fetchImage([post.imageConcept, post.primaryKeyword, ...post.keywords], slug, { withAttribution: true })

  // 6. Render and write MDX file.
  const mdxContent = renderMdx({
    titleEn: post.titleEn,
    titleFr: post.titleFr,
    excerptEn: post.excerptEn.slice(0, 155),
    excerptFr: post.excerptFr.slice(0, 155),
    category: post.category,
    date: todayIso(),
    readTime: calcReadTime(post.bodyEn),
    imageFile: image.filename,
    sourceDomain: article.source,
    sourceUrl: article.url,
    sourceExcerpt: article.excerpt,
    sourcePublishedAt: new Date(article.pubDate).toISOString(),
    bodyEn: post.bodyEn,
    bodyFr: post.bodyFr,
    primaryKeyword: post.primaryKeyword,
    keywords: post.keywords,
    imageConcept: post.imageConcept,
    editorialFormat: post.editorialFormat || targetFormat,
    linkedinCaption: post.linkedinCaption,
    facebookCaption: post.facebookCaption,
    xCaption: post.xCaption,
    newsletterTeaser: post.newsletterTeaser,
    autoApprove: true,
    imageAlt: image.imageAlt,
    imageCredit: image.imageCredit,
    imageSource: image.imageSource,
    imageLicense: image.imageLicense,
    approvedAt: new Date().toISOString(),
    seoLinks: buildSeoLinks({
      contentType: 'blog',
      title: post.titleEn,
      category: post.category,
      keywords: post.keywords,
      topicPath: topic.path,
    }),
  })

  fs.writeFileSync(
    path.join(process.cwd(), 'content', 'blog', `${slug}.mdx`),
    mdxContent
  )
  console.log(`MDX written: content/blog/${slug}.mdx`)

  // 7. Mark article as seen.
  seen.push(article.url)
  saveSeen(TRACKER_PATH, seen)

  // Publish through the verified main-branch workflow. The generated content is
  // marked published only after the quality, source, build, and image checks pass.
  commitAndPush({ slug, imageFile: image.filename, contentType: 'blog' })

  writeWorkflowOutput(slug)

  console.log(`Automated article published and submitted for production deployment: content/blog/${slug}.mdx`)
}

function writeWorkflowOutput(slug) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `published=true\nslug=${slug}\n`)
}

async function findUndeployedGeneratedBlog() {
  const generated = fs.readdirSync(path.join(process.cwd(), 'content', 'blog'))
    .filter(name => name.endsWith('.mdx'))
    .map(name => ({ slug: name.slice(0, -4), data: matter(fs.readFileSync(path.join(process.cwd(), 'content', 'blog', name), 'utf8')).data }))
    .filter(item => item.data.status === 'published' && item.data.editorialReview?.reviewType === 'automated-content-and-source-checks')
    .sort((a, b) => String(b.data.editorialReview.reviewedAt).localeCompare(String(a.data.editorialReview.reviewedAt)))

  const recent = generated[0]
  if (!recent) return null
  const siteUrl = (process.env.SITE_URL || 'https://hospitality121.com').replace(/\/$/, '')
  const publicSlug = publicContentSlug('blog', recent.slug)
  const response = await fetch(`${siteUrl}/content/${publicSlug}`, { signal: AbortSignal.timeout(20000) })
  if (response.ok) {
    const html = await response.text()
    const title = String(recent.data.title || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;')
    if ((html.includes(recent.data.title) || html.includes(title)) && recent.data.image) {
      const imageResponse = await fetch(new URL(recent.data.image, siteUrl), { method: 'HEAD', signal: AbortSignal.timeout(15000) })
      if (imageResponse.ok) return null
    }
  } else if (response.status !== 404) {
    throw new Error(`Could not determine whether the last generated article is live (HTTP ${response.status}). Refusing to create another article.`)
  }
  return recent
}

main().catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})


