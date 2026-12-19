// أدوات صغيرة مشتركة بين الموقع ولوحة التحكم

export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]

export function isoDate(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(iso, n) {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}

export function formatDate(iso, { withYear = false } = {}) {
  const d = parseISO(iso)
  const base = `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
  return withYear ? `${base} ${d.getFullYear()}` : base
}

export function shortDate(iso) {
  const d = parseISO(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function relativeDay(iso) {
  const today = isoDate()
  if (iso === today) return 'النهارده'
  if (iso === addDays(today, 1)) return 'بكرة'
  if (iso === addDays(today, -1)) return 'إمبارح'
  return formatDate(iso)
}

// 16:30 → "4:30 م"
export function timeLabel(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h < 12 ? 'ص' : 'م'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

export function minutesOf(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function money(n) {
  return `${Number(n).toLocaleString('en-US')} ج.م`
}

export const STATUS = {
  pending: { label: 'في انتظار التأكيد', tone: 'warn' },
  confirmed: { label: 'مؤكد', tone: 'ok' },
  done: { label: 'تمت', tone: 'muted' },
  cancelled: { label: 'ملغي', tone: 'bad' },
}

export function bookingRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return `MDA-${out}`
}

export function normalizePhone(input) {
  const digits = String(input || '').replace(/[^\d]/g, '')
  if (digits.startsWith('20')) return '0' + digits.slice(2)
  if (digits.length === 10 && digits.startsWith('1')) return '0' + digits
  return digits
}

export function isValidEgyptPhone(input) {
  return /^01[0125]\d{8}$/.test(normalizePhone(input))
}

export function whatsappLink(number, text = '') {
  const n = String(number).replace(/[^\d]/g, '')
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
