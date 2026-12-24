import Image from 'next/image'
import Link from 'next/link'
import type { Podcast } from '@/types/content'

export default function PodcastEpisodes({ items }: { items: Podcast[] }) {
  if (!items.length) return null
  return <section className="mx-auto max-w-7xl px-4 py-10" aria-labelledby="podcast-episodes-heading">
    <div className="mb-6 flex items-end justify-between gap-4">
      <div><p className="mb-1 text-xs uppercase tracking-widest text-gold">Hospitality121 conversations</p><h2 id="podcast-episodes-heading" className="font-serif text-3xl font-bold">Podcast episodes</h2></div>
      <Link href="/podcasts" className="text-sm font-bold text-gold hover:underline">All episodes →</Link>
    </div>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.slice(0, 3).map(item => <Link key={item.slug} href={'/content/' + item.slug} className="group overflow-hidden rounded-xl border border-gray-200 bg-surface">
        <div className="relative aspect-[16/9]"><Image src={item.image} alt={item.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform group-hover:scale-105" /></div>
        <div className="p-5"><p className="mb-2 text-xs uppercase tracking-wider text-gold">{item.category}</p><h3 className="font-serif text-xl font-bold leading-snug">{item.title}</h3><p className="mt-4 text-sm font-semibold text-gold">View episode →</p></div>
      </Link>)}
    </div>
  </section>
}
