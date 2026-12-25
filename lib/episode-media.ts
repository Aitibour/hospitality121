export function episodeMedia(value?: string): { src: string; kind: 'youtube' | 'spotify' } | null {
  try {
    const url = new URL(value || '')
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    if (['youtube.com', 'www.youtube.com', 'www.youtube-nocookie.com', 'youtu.be'].includes(url.hostname)) {
      const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(?:embed|shorts)\/([^/]+)$/.exec(url.pathname)?.[1]
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? { src: `https://www.youtube-nocookie.com/embed/${id}`, kind: 'youtube' } : null
    }
    if (url.hostname === 'open.spotify.com') {
      const id = /^\/(?:embed\/)?episode\/([A-Za-z0-9]{22})\/?$/.exec(url.pathname)?.[1]
      if (id) return { src: `https://open.spotify.com/embed/episode/${id}`, kind: 'spotify' }
    }
    return null
  } catch { return null }
}
