'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import type { ContentItem } from '@/types/content'
import CategoryLabel from './CategoryLabel'
import AuthorLine from './AuthorLine'
import { formatDate } from '@/lib/formatDate'
import FollowCTA from './FollowCTA'
import ArticleViews from './ArticleViews'

export type HeroItem = ContentItem & { href?: string; rss?: boolean; imageAlt?: string; imageCaption?: string; excerpt?: string }
type Props = { items: HeroItem[] }

export default function HeroCarousel({ items }: Props) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    for (const item of items) {
      const photo = new window.Image()
      photo.src = item.image
    }
  }, [items])

  const next = useCallback(() => setCurrent(c => (c + 1) % items.length), [items.length])
  const prev = useCallback(() => setCurrent(c => (c - 1 + items.length) % items.length), [items.length])

  useEffect(() => {
    if (items.length <= 1 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(next, 6000)
    return () => clearInterval(timer)
  }, [items.length, next, paused])

  if (items.length === 0) return null

  const item = items[current]
  const itemHref = item.href || `/content/${item.slug}`
  const externalItem = item.rss === true && !itemHref.startsWith('/content/') && item.rss === true
  const name = item.type === 'article' || item.type === 'news' || item.type === 'blog' ? item.author
    : item.type === 'podcast' ? item.guest
      : item.organizer
  const avatar = item.type === 'article' || item.type === 'news' || item.type === 'blog' ? item.authorAvatar
    : item.type === 'podcast' ? item.guestAvatar
      : item.organizerAvatar
  const meta = item.type === 'article' || item.type === 'news' || item.type === 'blog' ? item.readTime
    : item.type === 'podcast' ? item.duration
      : item.location
  const publishedAgo = formatDate(item.date)
  const slideId = 'hero-slide'

  return (
    <div
      aria-roledescription="carousel"
      aria-label="Featured content"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          prev()
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          next()
        }
      }}
      className="relative w-full h-[72svh] min-h-[420px] max-h-[760px] overflow-hidden md:h-[calc(100vh-64px)] md:min-h-[520px]"
    >
      <a href={itemHref} target={externalItem ? '_blank' : undefined} rel={externalItem ? 'noopener noreferrer' : undefined} aria-label={`Read ${item.title}`} className="absolute inset-0 z-0">
      <Image
        key={item.slug}
        src={item.image}
        alt={item.imageAlt || item.title}
        fill
        sizes="100vw"
        quality={75}
        className="object-cover"
        loading="eager"
        fetchPriority="high"
      />
      </a>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

      <div
        id={slideId}
        role="group"
        aria-roledescription="slide"
        aria-label={`${current + 1} of ${items.length}: ${item.title}`}
        aria-live={paused ? 'polite' : 'off'}
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 max-w-3xl p-4 pb-16 sm:p-6 sm:pb-16 md:p-10"
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <CategoryLabel label={item.category} />
          <span className="text-gray-300 text-sm" aria-hidden="true">·</span>
          <span className="text-gray-300 text-xs sm:text-sm">{publishedAgo}</span>
          {item.type !== 'event' && (
            <span className="text-xs bg-surface text-gold border border-gold/30 px-2 py-0.5 rounded">
              {item.type === 'podcast' ? 'PODCAST' : 'ARTICLE'}
            </span>
          )}
        </div>
        <a href={itemHref} target={externalItem ? '_blank' : undefined} rel={externalItem ? 'noopener noreferrer' : undefined} className="pointer-events-auto group/title block w-full min-w-0" title={item.title}>
          <h2 className="font-serif text-xl sm:text-3xl md:text-4xl font-bold text-gray-50 leading-tight mb-3 break-words group-hover/title:text-gold transition-colors">
            {item.title}
          </h2>
        </a>
          <a href={itemHref} target={externalItem ? '_blank' : undefined} rel={externalItem ? 'noopener noreferrer' : undefined} className="pointer-events-auto mb-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-950 shadow-sm hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            {itemHref.startsWith('/content/') && item.rss === true ? 'Read news brief' : 'Read full article'}
            <span aria-hidden="true">-&gt;</span>
          </a>
        {item.excerpt && <p className="mb-3 mt-3 max-w-2xl text-sm leading-relaxed text-gray-200 line-clamp-2">{item.excerpt}</p>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-gray-200">
          <AuthorLine name={name} avatar={avatar} date={publishedAgo} nameColor="text-gray-100" dateColor="text-gray-300" />
          <span className="text-gray-300 text-sm">{meta}</span>
          <ArticleViews slug={item.slug} />
        </div>
        <div className="pointer-events-auto"><FollowCTA compact /></div>
      </div>

      <div className="absolute bottom-3 right-2 z-30 flex items-center gap-1 sm:gap-3 md:bottom-6 md:right-6">
        <button onClick={prev} aria-label="Previous slide" className="hidden sm:grid h-10 w-10 place-items-center rounded-full bg-black/35 text-gray-100 hover:bg-black/60 hover:text-gray-50 text-2xl leading-none">‹</button>
        <div role="tablist" aria-label="Carousel slides">
          <div className="flex gap-1.5">
            {items.map((it, i) => (
              <button
                key={it.slug}
                onClick={() => setCurrent(i)}
                role="tab"
                aria-selected={i === current}
                aria-controls={slideId}
                aria-label={`Slide ${i + 1}`}
                className={`h-8 w-8 rounded-full grid place-items-center transition-colors before:block before:h-2 before:w-2 before:rounded-full ${
                  i === current ? 'before:bg-gold' : 'before:bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
        <button onClick={next} aria-label="Next slide" className="hidden sm:grid h-10 w-10 place-items-center rounded-full bg-black/35 text-gray-100 hover:bg-black/60 hover:text-gray-50 text-2xl leading-none">›</button>
      </div>
    </div>
  )
}
