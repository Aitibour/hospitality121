'use client'

export default function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('h121-theme', next) } catch { /* Theme still works without storage. */ }
  }
  return <button onClick={toggle} className="theme-toggle grid h-10 w-10 place-items-center rounded-full border border-current/20 hover:text-gold" aria-label="Toggle dark and light mode">
    <span className="theme-sun" aria-hidden="true">☀</span>
    <span className="theme-moon" aria-hidden="true">☾</span>
  </button>
}
