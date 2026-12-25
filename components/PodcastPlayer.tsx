import { episodeMedia } from '@/lib/episode-media'

type Props = {
  title: string
  guest: string
  duration: string
  embedUrl?: string
  showNotes?: string
}

export default function PodcastPlayer({ title, guest, duration, embedUrl, showNotes }: Props) {
  const media = episodeMedia(embedUrl)
  return (
    <section aria-label="Episode player" className="mb-10 bg-surface rounded-xl overflow-hidden border border-muted/10">
      <div className="p-5">
        <p className="text-xs font-bold tracking-widest text-gold uppercase mb-1">Hospitality121 Podcast</p>
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-xs text-muted">{guest} · {duration}</p>
      </div>
      {media ? (
        <iframe src={media.src} title={`${media.kind === 'youtube' ? 'Watch' : 'Listen to'} ${title}`} className={media.kind === 'youtube' ? 'aspect-video w-full' : 'h-[232px] w-full'} loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <div className="flex aspect-video flex-col items-center justify-center gap-3 border-t border-gold/20 bg-[#101c2d] px-6 text-center text-gray-100">
          <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/50 text-gold" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5v14l11-7Z" /></svg>
          </span>
          <p className="text-xs uppercase tracking-widest text-gold">Episode preview</p>
          <h2 className="font-serif text-2xl font-bold">Recording coming soon</h2>
          <p className="max-w-sm text-sm text-gray-300">This is a player placeholder. Audio or video will appear here when the recording is available.</p>
        </div>
      )}
      {showNotes && <div className="px-5 pb-5"><h2 className="text-sm font-bold mb-2">Episode notes</h2><p className="text-sm text-muted leading-relaxed">{showNotes}</p></div>}
    </section>
  )
}
