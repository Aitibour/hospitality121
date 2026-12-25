'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import ThemeToggle from './ThemeToggle'
import { useLanguage } from '@/context/LanguageContext'

type DropdownItem = { label: string; href: string; description?: string }
type NavItem = { key: string; label: string; href: string; dropdown?: DropdownItem[] }

const NAV: NavItem[] = [
  {
    key: 'home',
    label: 'Home',
    href: '/',
  },
  {
    key: 'insights',
    label: 'Insights',
    href: '/insights',
    dropdown: [
      { label: 'Hospitality News',       href: '/news',       description: 'Latest hotel industry updates' },
      { label: 'Articles & Editorials',  href: '/insights',   description: 'In-depth editorial coverage' },
      { label: 'Events & Conferences',   href: '/events',     description: 'Industry summits and forums' },
      { label: 'Industry Insights',      href: '/blog',       description: 'Perspectives and analysis' },
      { label: 'Hospitality Leadership', href: '/hospitality-leadership', description: 'Leadership and hotel management' },
      { label: 'Hospitality Recruitment', href: '/hospitality-recruitment', description: 'Careers, staffing, and retention' },
      { label: 'Hotel Operations',        href: '/hotel-operations', description: 'How hotel teams run day to day' },
      { label: 'Guest Experience',        href: '/guest-experience', description: 'Service, loyalty, and the guest journey' },
      { label: 'Luxury Hospitality',      href: '/luxury-hospitality', description: 'Luxury hotels, resorts, and experiences' },
      { label: 'Interviews',             href: '/interviews', description: 'Executive conversations' },
      { label: 'Hospitality Trends',     href: '/hospitality-trends', description: 'Market signals and trend analysis' },
    ],
  },
  {
    key: 'about',
    label: 'About',
    href: '/about',
    dropdown: [
      { label: 'Editorial Standards',  href: '/editorial-standards', description: 'How we research and verify content' },
      { label: 'Advertise',            href: '/advertise',           description: 'Reach hospitality leaders' },
    ],
  },
  {
    key: 'technology',
    label: 'Technology',
    href: '/technology',
    dropdown: [
      { label: 'Hospitality AI',       href: '/technology/ai',          description: 'AI and machine learning in hotels' },
      { label: 'PMS & POS Systems',   href: '/technology/pms-pos',     description: 'Property management and point of sale' },
      { label: 'Key & Mobile Key',    href: '/technology/key-systems',  description: 'RFID locks, mobile key and access' },
      { label: 'IPTV & Signage',      href: '/technology/iptv-signage', description: 'In-room entertainment and displays' },
      { label: 'Cybersecurity',       href: '/technology/cybersecurity',description: 'Data protection and guest privacy' },
      { label: 'Smart Hotels',        href: '/technology/smart-hotels', description: 'IoT rooms and connected operations' },
      { label: 'Revenue Management',  href: '/technology/revenue-management', description: 'AI pricing and commercial analytics' },
      { label: 'Tech Companies',      href: '/technology/companies',    description: 'Vendors, startups, consultants, and partners' },
      { label: 'Tech Events',         href: '/technology/events',       description: 'HITEC, forums, expos, and awards' },
      { label: 'Tech Careers',        href: '/technology/careers',      description: 'Jobs, courses, certifications, and skills' },
    ],
  },
  {
    key: 'sustainability',
    label: 'Sustainability',
    href: '/sustainability',
    dropdown: [
      { label: 'Sustainable Operations', href: '/sustainability/sustainable-operations', description: 'Eco-friendly hotel operations' },
      { label: 'Smart Operations',       href: '/sustainability/smart-operations',       description: 'Energy and resource optimisation' },
      { label: 'Green Technologies',     href: '/sustainability/green-technologies',     description: 'Sustainable tech solutions' },
      { label: 'ESG & Future Travel',    href: '/sustainability/esg-reporting',          description: 'ESG strategies and reporting' },
    ],
  },
  {
    key: 'podcasts',
    label: 'Podcasts',
    href: '/podcasts',
    dropdown: [
      { label: 'All Episodes',         href: '/podcasts',   description: 'Full episode library' },
      { label: 'Executive Interviews', href: '/podcasts',   description: 'C-suite conversations' },
      { label: 'Hospitality Leaders',  href: '/podcasts',   description: 'General managers and operators' },
      { label: 'Tech Conversations',   href: '/podcasts',   description: 'CIOs, CTOs, and founders' },
      { label: 'Media & Social',       href: '/media',      description: 'YouTube, TikTok, Spotify and more' },
    ],
  },
  {
    key: 'collaborate',
    label: 'Collaborate',
    href: '/collaborate',
    dropdown: [
      { label: 'Submit an Article',   href: '/collaborate#article',     description: 'Contribute editorial content' },
      { label: 'Sponsorships',        href: '/advertise',               description: 'Reach hospitality leaders' },
      { label: 'Contact the Team',     href: '/contact',                 description: 'Talk to Hospitality121' },
    ],
  },
]


export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { locale, setLocale } = useLanguage()
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])
  const topics = [
    ['Hotel operations', '/hotel-operations'], ['Guest experience', '/guest-experience'],
    ['Technology', '/technology'], ['Sustainability', '/sustainability'],
    ['Leadership', '/hospitality-leadership'], ['Podcast episodes', '/podcasts'],
  ]
  return (
    <nav aria-label="Main" className="compact-nav sticky top-0 z-50 border-b shadow-sm">
      <div className="relative mx-auto flex h-[80px] max-w-7xl items-center justify-between gap-3 px-4">
        <button ref={trigger} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="compact-navigation" className="flex min-h-11 items-center gap-2 font-semibold hover:text-gold xl:order-3" aria-label="Explore menu">
          <span aria-hidden="true" className="text-2xl">{open ? '×' : '☰'}</span><span className="hidden sm:inline">Explore</span>
        </button>
        <Link href="/" aria-label="Hospitality121 home" className="flex items-center gap-2 xl:order-1">
          <Image src="/images/Logo.png" alt="" width={40} height={40} className="rounded-full" />
          <span className="font-serif text-lg font-bold sm:text-3xl xl:text-2xl">Hospitality<span className="text-gold">121</span></span>
        </Link>
        <div className="hidden xl:flex xl:order-2 items-center gap-5 text-sm font-semibold">
          {[["Home", "/"], ["Insights", "/insights"], ["Technology", "/technology"], ["Podcasts", "/podcasts"], ["Events", "/events"], ["About", "/about"]].map(([label, href]) => <Link key={href} href={href} className="py-3 hover:text-gold">{label}</Link>)}
        </div>
        <div className="flex items-center justify-end gap-2 sm:gap-3 xl:order-4">
          <ThemeToggle />
          <Link href="/search" aria-label="Search" className="hidden sm:grid h-10 w-10 place-items-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          </Link>
          <Link href="/subscribe" className="hidden md:block rounded-md bg-gold px-5 py-2 text-sm font-bold text-gray-900">Subscribe</Link>
        </div>
      </div>
      <div className="topic-strip border-t border-gold/50 overflow-x-auto">
        <div className="mx-auto flex w-max min-w-full justify-center gap-6 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest sm:gap-8">
          {topics.map(([label, href]) => <Link key={href} href={href} className="whitespace-nowrap hover:text-gold">{label}</Link>)}
        </div>
      </div>
      {open && <div id="compact-navigation" className="compact-nav absolute inset-x-0 top-full max-h-[75vh] overflow-y-auto border-b shadow-xl">
        <div className="mx-auto grid max-w-7xl gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">
          {NAV.map(item => <div key={item.key}>
            <Link onClick={() => setOpen(false)} href={item.href} className="mb-3 block font-serif text-xl font-bold hover:text-gold">{item.label}</Link>
            {item.dropdown?.map(sub => <Link onClick={() => setOpen(false)} key={sub.label} href={sub.href} className="block py-1.5 text-sm text-muted hover:text-gold">{sub.label}</Link>)}
          </div>)}
          <div className="flex flex-col gap-3 text-sm">
            <Link href="/search" onClick={() => setOpen(false)}>Search the site</Link>
            <Link href="/subscribe" onClick={() => setOpen(false)}>Subscribe to the briefing</Link>
            <div className="flex gap-4">
              <button onClick={() => setLocale('en')} aria-pressed={locale === 'en'}>EN</button>
              <button onClick={() => setLocale('fr')} aria-pressed={locale === 'fr'}>FR</button>
            </div>
          </div>
        </div>
      </div>}
    </nav>
  )
}
