const LOCALE_MAP: Record<string, string> = {
  'pt-BR': 'pt-BR',
  en: 'en-US',
  es: 'es-ES',
}

function locale(lang: string) {
  return LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR']
}

/** Seconds -> mm:ss (or h:mm:ss past one hour). */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number) => n.toString().padStart(2, '0')
  if (h > 0) return `${h}:${pad(m)}:${pad(sec)}`
  return `${pad(m)}:${pad(sec)}`
}

/** Compact spoken duration, e.g. "3m 34s" — handy for KPI cards. */
export function formatDurationShort(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  if (m === 0) return `${sec}s`
  return `${m}m ${sec.toString().padStart(2, '0')}s`
}

/** Locale-aware clock time (HH:MM). */
export function formatTime(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale(lang), { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

/** Locale-aware date (medium). */
export function formatDate(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'medium' }).format(new Date(iso))
}

/** Locale-aware date + time. */
export function formatDateTime(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}

/** Whole-number percent string. */
export function percent(value: number): string {
  return `${Math.round(value)}%`
}

/** Compact number, e.g. 1340 -> 1.3 mil / 1.3k. */
export function formatCompact(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(locale(lang), { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

/** Thousand-separated integer. */
export function formatNumber(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(locale(lang)).format(value)
}

/** Relative time from an ISO timestamp. */
export function fromNow(iso: string, lang = 'pt-BR'): string {
  const rtf = new Intl.RelativeTimeFormat(locale(lang), { numeric: 'auto' })
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute')
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}
