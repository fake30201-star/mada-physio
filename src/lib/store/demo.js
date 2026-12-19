// مخزن البيانات في وضع العرض التجريبي: كل حاجة محفوظة في localStorage،
// بنفس الشكل اللي Supabase بيرجّعه، عشان الموقع يشتغل من غير أي حساب مدفوع.

import { CLINIC, SERVICES, TEAM, SEED_APPOINTMENTS, PATIENT_NOTES, SEED_CLOSURES, SEED_LEAVES } from '../seed.js'
import {
  addDays, isoDate, minutesOf, bookingRef, normalizePhone, formatDate, shortDate, WEEKDAYS, parseISO,
} from '../helpers.js'
import {
  findClosure, findLeave, doctorWorksOn, doctorRange, centreRange, timeWithinRange, workDaysOf,
} from '../availability.js'

const DB_KEY = 'mada.db.v4'
const SESSION_KEY = 'mada.session.v1'
export const DEMO_ADMIN = { email: 'admin@mada.center', password: 'Mada2026' }

const listeners = new Set()
function emit() {
  listeners.forEach((fn) => fn())
}
export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function buildSeed() {
  const today = isoDate()
  const appointments = SEED_APPOINTMENTS.map((a, i) => ({
    id: `apt-${i + 1}`,
    ref: `MDA-${String(1000 + i * 7).slice(-4)}`,
    patient_name: a.name,
    phone: a.phone,
    service_id: (SERVICES.find((x) => x.slug === a.service) || {}).id || a.service,
    doctor_id: a.doctor,
    date: addDays(today, a.day),
    time: a.time,
    status: a.status,
    notes: a.notes || '',
    created_at: new Date(Date.now() - (10 - Math.min(i, 9)) * 3600 * 1000).toISOString(),
  }))

  const byPhone = new Map()
  appointments.forEach((a) => {
    const key = normalizePhone(a.phone)
    const prev = byPhone.get(key)
    if (!prev) {
      byPhone.set(key, { name: a.patient_name, first: a.date, last: a.date })
    } else {
      if (a.date < prev.first) prev.first = a.date
      if (a.date > prev.last) prev.last = a.date
    }
  })

  const patients = [...byPhone.entries()].map(([phone, info], i) => ({
    id: `pat-${i + 1}`,
    name: info.name,
    phone,
    first_visit: info.first,
    note: PATIENT_NOTES[phone] || '',
    created_at: new Date(Date.now() - (30 - i) * 86400000).toISOString(),
  }))

  return {
    services: SERVICES.map((s) => ({ ...s, active: true })),
    doctors: TEAM.map((d) => ({ ...d, workDays: workDaysOf(d), workHours: d.workHours || [10, 21], active: d.active !== false })),
    closures: [...SEED_CLOSURES],
    leaves: [...SEED_LEAVES],
    appointments,
    patients,
    settings: {
      phone: CLINIC.phone,
      whatsapp: CLINIC.whatsapp,
      address: CLINIC.address,
      hours: CLINIC.hours,
      openHours: CLINIC.openHours,
      slotMinutes: CLINIC.slotMinutes,
    },
  }
}

function read() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    /* تجاهل — هنعيد البناء */
  }
  const fresh = buildSeed()
  write(fresh)
  return fresh
}

function write(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
  emit()
}

function mutate(fn) {
  const db = read()
  const result = fn(db)
  write(db)
  return result
}

const delay = (v) => new Promise((res) => setTimeout(() => res(v), 60))

// ——— الحساب ———
export async function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export async function signIn(email, password) {
  const ok = email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password
  if (!ok) throw new Error('الإيميل أو الباسورد غلط')
  const session = { email: DEMO_ADMIN.email, name: 'د. يوسف الشريف', role: 'admin' }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return delay(session)
}

export async function signOut() {
  localStorage.removeItem(SESSION_KEY)
  return delay(true)
}

// ——— الخدمات والفريق ———
export async function listServices({ includeInactive = false } = {}) {
  const db = read()
  return delay(db.services.filter((s) => includeInactive || s.active !== false))
}

function doctorsOf(db) {
  return db.doctors || db.team || []
}

export async function getService(slug) {
  const db = read()
  return delay(db.services.find((s) => s.slug === slug) || null)
}

// الصفحات العامة بتشوف الأخصائيين النشطين بس
export async function listTeam() {
  return delay(doctorsOf(read()).filter((d) => d.active !== false))
}

export async function listDoctors({ includeInactive = false } = {}) {
  const db = read()
  return delay(doctorsOf(db).filter((d) => includeInactive || d.active !== false))
}

export async function createDoctor(payload) {
  return delay(
    mutate((db) => {
      if (!db.doctors) db.doctors = doctorsOf(db)
      const doctor = {
        id: `dr-${Date.now().toString(36)}`,
        name: payload.name,
        role: payload.role || '',
        years: Number(payload.years) || 0,
        initials: payload.initials || payload.name.replace(/^د\.\s*/, '').trim().split(' ').map((w) => w[0]).join('').slice(0, 2),
        color: payload.color || 'teal',
        bio: payload.bio || '',
        tags: payload.tags || [],
        services: payload.services || [],
        workDays: workDaysOf(payload),
        workHours: payload.workHours || [10, 21],
        active: payload.active !== false,
      }
      db.doctors.push(doctor)
      return doctor
    })
  )
}

export async function updateDoctor(id, patch) {
  return delay(
    mutate((db) => {
      const doctor = doctorsOf(db).find((d) => d.id === id)
      if (!doctor) throw new Error('الأخصائي مش موجود')
      Object.assign(doctor, patch)
      if (!db.doctors) db.doctors = doctorsOf(db)
      return doctor
    })
  )
}

export async function deleteDoctor(id) {
  return delay(
    mutate((db) => {
      if (!db.doctors) db.doctors = doctorsOf(db)
      db.doctors = db.doctors.filter((d) => d.id !== id)
      db.leaves = (db.leaves || []).filter((l) => l.doctor_id !== id)
      return true
    })
  )
}

// ——— أيام القفل وإجازات الأخصائيين ———
export async function listClosures() {
  const db = read()
  return delay([...(db.closures || [])].sort((a, b) => a.date.localeCompare(b.date)))
}

export async function createClosure({ date, reason = '' }) {
  return delay(
    mutate((db) => {
      if (!db.closures) db.closures = []
      if (db.closures.some((c) => c.date === date)) throw new Error('اليوم ده مقفول بالفعل.')
      const closure = { id: `cls-${Date.now().toString(36)}`, date, reason: reason || '' }
      db.closures.push(closure)
      return closure
    })
  )
}

export async function deleteClosure(id) {
  return delay(
    mutate((db) => {
      db.closures = (db.closures || []).filter((c) => c.id !== id)
      return true
    })
  )
}

export async function deleteLeave(id) {
  return delay(
    mutate((db) => {
      db.leaves = (db.leaves || []).filter((l) => l.id !== id)
      return true
    })
  )
}

export async function listLeaves() {
  const db = read()
  return delay([...(db.leaves || [])].sort((a, b) => a.from.localeCompare(b.from)))
}

export async function createLeave({ doctor_id, from, to, reason = '' }) {
  return delay(
    mutate((db) => {
      if (!db.leaves) db.leaves = []
      const doctor = doctorsOf(db).find((d) => d.id === doctor_id)
      if (!doctor) throw new Error('اختار أخصائي.')
      if (!from || !to) throw new Error('اختار تاريخ البداية والنهاية.')
      if (to < from) throw new Error('تاريخ النهاية قبل البداية.')
      const overlap = db.leaves.some(
        (l) => l.doctor_id === doctor_id && !(to < l.from || from > l.to)
      )
      if (overlap) throw new Error('في إجازة تانية لنفس الأخصائي في نفس الفترة.')
      const leave = { id: `lv-${Date.now().toString(36)}`, doctor_id, from, to, reason: reason || '' }
      db.leaves.push(leave)
      return leave
    })
  )
}

export async function createService(payload) {
  return delay(
    mutate((db) => {
      const id = `svc-${Date.now().toString(36)}`
      const slug = payload.slug || `service-${db.services.length + 1}`
      const service = {
        id,
        slug,
        name: payload.name,
        short: payload.short || '',
        long: payload.long || '',
        conditions: payload.conditions || [],
        sessions: payload.sessions || '6 – 8 جلسات',
        duration: Number(payload.duration) || 45,
        price: Number(payload.price) || 0,
        icon: payload.icon || 'spine',
        active: payload.active !== false,
        featured: false,
      }
      db.services.push(service)
      return service
    })
  )
}

export async function updateService(id, patch) {
  return delay(
    mutate((db) => {
      const s = db.services.find((x) => x.id === id)
      if (!s) throw new Error('الخدمة مش موجودة')
      Object.assign(s, patch)
      return s
    })
  )
}

export async function deleteService(id) {
  return delay(
    mutate((db) => {
      db.services = db.services.filter((s) => s.id !== id)
      return true
    })
  )
}

// ——— المواعيد ———
function decorate(db, appt) {
  const service = db.services.find((s) => s.id === appt.service_id)
  const doctor = doctorsOf(db).find((t) => t.id === appt.doctor_id)
  return {
    ...appt,
    service_name: service?.name || 'خدمة محذوفة',
    service_price: service?.price || 0,
    service_duration: service?.duration || 45,
    doctor_name: doctor?.name || 'أي أخصائي متاح',
  }
}

export async function listAppointments({ status = 'all', date = null, from = null, to = null, search = '' } = {}) {
  const db = read()
  let rows = db.appointments.map((a) => decorate(db, a))
  if (status && status !== 'all') rows = rows.filter((a) => a.status === status)
  if (date) rows = rows.filter((a) => a.date === date)
  if (from) rows = rows.filter((a) => a.date >= from)
  if (to) rows = rows.filter((a) => a.date <= to)
  if (search) {
    const q = search.trim()
    rows = rows.filter(
      (a) => a.patient_name.includes(q) || a.phone.includes(q) || a.ref.toLowerCase().includes(q.toLowerCase())
    )
  }
  rows.sort((a, b) => (a.date === b.date ? minutesOf(a.time) - minutesOf(b.time) : a.date.localeCompare(b.date)))
  return delay(rows)
}

export async function takenSlots(date, doctorId) {
  const db = read()
  const rows = db.appointments.filter(
    (a) => a.date === date && a.status !== 'cancelled' && (a.doctor_id === doctorId || !doctorId)
  )
  return delay(rows.map((a) => a.time))
}

// بيمنع أي حجز في يوم مقفول، أو مع أخصائي في إجازة أو خارج مواعيده
function assertBookable(db, payload) {
  const date = payload.date
  const closure = findClosure(db.closures, date)
  if (closure) {
    throw new Error(
      `المركز مقفول يوم ${formatDate(date)}${closure.reason ? ` (${closure.reason})` : ''}. اختار يوم تاني.`
    )
  }
  if (!centreRange(db.settings, date)) throw new Error('المركز مش بيفتح في اليوم ده. اختار يوم تاني.')

  const service = db.services.find((s) => s.id === payload.service_id)
  const duration = Number(service?.duration) || 45
  const doctor = doctorsOf(db).find((d) => d.id === payload.doctor_id)

  if (doctor) {
    if (doctor.active === false) throw new Error('الأخصائي ده متوقف عن استقبال الحجوزات. اختار أخصائي تاني.')
    const leave = findLeave(db.leaves, doctor.id, date)
    if (leave) {
      throw new Error(
        `${doctor.name} في إجازة من ${shortDate(leave.from)} لـ ${shortDate(leave.to)}. اختار يوم تاني أو أخصائي تاني.`
      )
    }
    if (!doctorWorksOn(doctor, date)) {
      throw new Error(`${doctor.name} مش بيشتغل يوم ${WEEKDAYS[parseISO(date).getDay()]}. اختار يوم تاني.`)
    }
    if (!timeWithinRange(payload.time, doctorRange(doctor, db.settings, date), duration)) {
      throw new Error('الميعاد ده خارج مواعيد شغل الأخصائي. اختار ميعاد تاني.')
    }
    const clash = db.appointments.some(
      (a) => a.date === date && a.time === payload.time && a.doctor_id === doctor.id && a.status !== 'cancelled'
    )
    if (clash) throw new Error('الميعاد ده محجوز بالفعل. اختار ميعاد تاني.')
    return
  }

  // من غير أخصائي محدد: لازم يكون في أخصائي واحد على الأقل فاضي في الميعاد ده
  const candidates = doctorsOf(db).filter(
    (d) =>
      d.active !== false &&
      (!service?.slug || !(d.services || []).length || (d.services || []).includes(service.slug))
  )
  // خدمة جديدة لسه محدش متسجل عليها: بنسمح بالحجز في مواعيد المركز بس
  if (!candidates.length) {
    const range = centreRange(db.settings, date)
    if (!timeWithinRange(payload.time, range, duration)) {
      throw new Error('الميعاد ده خارج مواعيد العمل. اختار ميعاد تاني.')
    }
    return
  }
  const free = candidates.filter((d) => {
    if (findLeave(db.leaves, d.id, date)) return false
    if (!timeWithinRange(payload.time, doctorRange(d, db.settings, date), duration)) return false
    return !db.appointments.some(
      (a) => a.date === date && a.time === payload.time && a.doctor_id === d.id && a.status !== 'cancelled'
    )
  })
  if (!free.length) throw new Error('مفيش أخصائي متاح في الميعاد ده. اختار ميعاد تاني.')
}

export async function createAppointment(payload) {
  return delay(
    mutate((db) => {
      assertBookable(db, payload)
      const phone = normalizePhone(payload.phone)
      const appt = {
        id: `apt-${Date.now().toString(36)}`,
        ref: bookingRef(),
        patient_name: payload.patient_name.trim(),
        phone,
        service_id: payload.service_id,
        doctor_id: payload.doctor_id || '',
        date: payload.date,
        time: payload.time,
        status: 'pending',
        notes: payload.notes || '',
        created_at: new Date().toISOString(),
      }
      db.appointments.push(appt)
      if (!db.patients.some((p) => p.phone === phone)) {
        db.patients.push({
          id: `pat-${Date.now().toString(36)}`,
          name: appt.patient_name,
          phone,
          first_visit: appt.date,
          note: '',
          created_at: new Date().toISOString(),
        })
      }
      return decorate(db, appt)
    })
  )
}

export async function setAppointmentStatus(id, status) {
  return delay(
    mutate((db) => {
      const a = db.appointments.find((x) => x.id === id)
      if (!a) throw new Error('الموعد مش موجود')
      a.status = status
      return decorate(db, a)
    })
  )
}

export async function listPatients() {
  const db = read()
  const rows = db.patients.map((p) => {
    const mine = db.appointments.filter((a) => normalizePhone(a.phone) === p.phone)
    const done = mine.filter((a) => a.status === 'done' || a.status === 'confirmed')
    const last = mine.map((a) => a.date).sort().slice(-1)[0] || p.first_visit
    const next = mine
      .filter((a) => a.status === 'pending' || a.status === 'confirmed')
      .map((a) => a.date)
      .sort()[0]
    return {
      ...p,
      visits: mine.length,
      completed: mine.filter((a) => a.status === 'done').length,
      last_visit: last,
      next_visit: next || null,
      total: done.reduce((sum, a) => {
        const s = db.services.find((x) => x.id === a.service_id)
        return sum + (s?.price || 0)
      }, 0),
    }
  })
  rows.sort((a, b) => (b.last_visit || '').localeCompare(a.last_visit || ''))
  return delay(rows)
}

export async function updatePatientNote(phone, note) {
  return delay(
    mutate((db) => {
      const p = db.patients.find((x) => x.phone === normalizePhone(phone))
      if (p) p.note = note
      return p
    })
  )
}

// ——— الإعدادات والإحصاءات ———
export async function getSettings() {
  return delay(read().settings)
}

export async function saveSettings(patch) {
  return delay(
    mutate((db) => {
      db.settings = { ...db.settings, ...patch }
      return db.settings
    })
  )
}

export async function getStats() {
  const db = read()
  const today = isoDate()
  const weekEnd = addDays(today, 7)
  const rows = db.appointments
  const todayRows = rows.filter((a) => a.date === today && a.status !== 'cancelled')
  const pending = rows.filter((a) => a.status === 'pending' && a.date >= today)
  const week = rows.filter((a) => a.date >= today && a.date <= weekEnd && a.status !== 'cancelled')
  const revenue = week.reduce((sum, a) => {
    const s = db.services.find((x) => x.id === a.service_id)
    return sum + (s?.price || 0)
  }, 0)
  const monthStart = isoDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const newPatients = db.patients.filter((p) => (p.created_at || '').slice(0, 10) >= monthStart).length
  return delay({
    todayCount: todayRows.length,
    todayConfirmed: todayRows.filter((a) => a.status === 'confirmed').length,
    pendingCount: pending.length,
    weekCount: week.length,
    weekRevenue: revenue,
    newPatients,
    totalPatients: db.patients.length,
  })
}

export async function resetDemoData() {
  localStorage.removeItem(DB_KEY)
  read()
  return delay(true)
}

export const mode = 'demo'
