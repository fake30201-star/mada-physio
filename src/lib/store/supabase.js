// نفس واجهة وضع العرض، بس متوصّلة بـ Supabase.
// شغّل ملف supabase/schema.sql الأول، وحط VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY.

import { createClient } from '@supabase/supabase-js'
import { formatDate } from '../helpers.js'

const url = import.meta.env.VITE_SUPABASE_URL
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && anon ? createClient(url, anon) : null
export const mode = 'supabase'

export function subscribe() {
  return () => {}
}

function unwrap({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

// ——— الحساب ———
export async function getSession() {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return null
  const { data: admin } = await supabase
    .from('admins')
    .select('user_id, full_name')
    .eq('user_id', data.session.user.id)
    .maybeSingle()
  if (!admin) return null
  return { email: data.session.user.email, name: admin.full_name || 'مسؤول', role: 'admin' }
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error('الإيميل أو الباسورد غلط')
  const { data: admin } = await supabase
    .from('admins')
    .select('user_id, full_name')
    .eq('user_id', data.user.id)
    .maybeSingle()
  if (!admin) {
    await supabase.auth.signOut()
    throw new Error('الحساب ده مش مسؤول في المركز')
  }
  return { email: data.user.email, name: admin.full_name || 'مسؤول', role: 'admin' }
}

export async function signOut() {
  await supabase.auth.signOut()
  return true
}

// ——— الخدمات والفريق ———
export async function listServices({ includeInactive = false } = {}) {
  let q = supabase.from('services').select('*').order('sort_order', { ascending: true })
  if (!includeInactive) q = q.eq('active', true)
  return unwrap(await q)
}

export async function getService(slug) {
  const { data, error } = await supabase.from('services').select('*').eq('slug', slug).maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

export async function listTeam() {
  return listDoctors()
}

// الأعمدة في قاعدة البيانات snake_case، والتطبيق بيشتغل camelCase
function mapDoctor(row) {
  return {
    ...row,
    workDays: row.work_days || [],
    workHours: row.work_hours || [10, 21],
    active: row.active !== false,
  }
}

function doctorRow(d) {
  const row = {}
  if (d.name !== undefined) row.name = d.name
  if (d.role !== undefined) row.role = d.role
  if (d.years !== undefined) row.years = Number(d.years) || 0
  if (d.initials !== undefined) row.initials = d.initials
  if (d.color !== undefined) row.color = d.color
  if (d.bio !== undefined) row.bio = d.bio
  if (d.tags !== undefined) row.tags = d.tags
  if (d.services !== undefined) row.services = d.services
  if (d.workDays !== undefined) row.work_days = d.workDays
  if (d.workHours !== undefined) row.work_hours = d.workHours
  if (d.active !== undefined) row.active = d.active
  return row
}

export async function listDoctors({ includeInactive = false } = {}) {
  let q = supabase.from('team').select('*').order('sort_order', { ascending: true })
  if (!includeInactive) q = q.eq('active', true)
  const rows = unwrap(await q)
  return rows.map(mapDoctor)
}

export async function createDoctor(payload) {
  return mapDoctor(unwrap(await supabase.from('team').insert(doctorRow(payload)).select().single()))
}

export async function updateDoctor(id, patch) {
  return mapDoctor(unwrap(await supabase.from('team').update(doctorRow(patch)).eq('id', id).select().single()))
}

export async function deleteDoctor(id) {
  unwrap(await supabase.from('doctor_leaves').delete().eq('doctor_id', id))
  unwrap(await supabase.from('team').delete().eq('id', id))
  return true
}

// ——— أيام القفل وإجازات الأخصائيين ———
function mapLeave(row) {
  return { ...row, from: row.from_date, to: row.to_date }
}

export async function listClosures() {
  return unwrap(await supabase.from('closures').select('*').order('date', { ascending: true }))
}

export async function createClosure({ date, reason = '' }) {
  return unwrap(await supabase.from('closures').insert({ date, reason }).select().single())
}

export async function deleteClosure(id) {
  unwrap(await supabase.from('closures').delete().eq('id', id))
  return true
}

export async function listLeaves() {
  const rows = unwrap(await supabase.from('doctor_leaves').select('*').order('from_date', { ascending: true }))
  return rows.map(mapLeave)
}

export async function createLeave({ doctor_id, from, to, reason = '' }) {
  const row = { doctor_id, from_date: from, to_date: to, reason }
  return mapLeave(unwrap(await supabase.from('doctor_leaves').insert(row).select().single()))
}

export async function deleteLeave(id) {
  unwrap(await supabase.from('doctor_leaves').delete().eq('id', id))
  return true
}

export async function createService(payload) {
  return unwrap(await supabase.from('services').insert(payload).select().single())
}

export async function updateService(id, patch) {
  return unwrap(await supabase.from('services').update(patch).eq('id', id).select().single())
}

export async function deleteService(id) {
  unwrap(await supabase.from('services').delete().eq('id', id))
  return true
}

// ——— المواعيد ———
const APPOINTMENT_SELECT = '*, services(name, price, duration), team(name)'

function decorate(row) {
  return {
    ...row,
    service_name: row.services?.name || 'خدمة محذوفة',
    service_price: row.services?.price || 0,
    service_duration: row.services?.duration || 45,
    doctor_name: row.team?.name || 'أي أخصائي متاح',
  }
}

export async function listAppointments({ status = 'all', date = null, from = null, to = null, search = '' } = {}) {
  let q = supabase.from('appointments').select(APPOINTMENT_SELECT)
  if (status && status !== 'all') q = q.eq('status', status)
  if (date) q = q.eq('date', date)
  if (from) q = q.gte('date', from)
  if (to) q = q.lte('date', to)
  if (search) q = q.or(`patient_name.ilike.%${search}%,phone.ilike.%${search}%,ref.ilike.%${search}%`)
  const rows = unwrap(await q)
  return rows.map(decorate).sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)))
}

export async function takenSlots(date, doctorId) {
  let q = supabase.from('appointments').select('time').eq('date', date).neq('status', 'cancelled')
  if (doctorId) q = q.eq('doctor_id', doctorId)
  const rows = unwrap(await q)
  return rows.map((r) => r.time.slice(0, 5))
}

export async function createAppointment(payload) {
  await assertBookable(payload)
  const row = {
    patient_name: payload.patient_name.trim(),
    phone: payload.phone,
    service_id: payload.service_id,
    doctor_id: payload.doctor_id || null,
    date: payload.date,
    time: payload.time,
    status: 'pending',
    notes: payload.notes || '',
  }
  const created = unwrap(await supabase.from('appointments').insert(row).select(APPOINTMENT_SELECT).single())
  return decorate(created)
}

// نفس فحوصات وضع العرض: يوم مقفول أو أخصائي في إجازة
// (وفي قاعدة البيانات فيه trigger بيمنعها حتى لو حد نادى الـ API مباشرة)
async function assertBookable(payload) {
  const { data: closures } = await supabase.from('closures').select('date').eq('date', payload.date)
  if ((closures || []).length) {
    throw new Error(`المركز مقفول يوم ${formatDate(payload.date)}. اختار يوم تاني.`)
  }
  if (!payload.doctor_id) return
  const { data: leaves } = await supabase
    .from('doctor_leaves')
    .select('from_date, to_date')
    .eq('doctor_id', payload.doctor_id)
    .lte('from_date', payload.date)
    .gte('to_date', payload.date)
  if ((leaves || []).length) {
    throw new Error('الأخصائي في إجازة في اليوم ده. اختار يوم تاني أو أخصائي تاني.')
  }
}

export async function setAppointmentStatus(id, status) {
  const updated = unwrap(await supabase.from('appointments').update({ status }).eq('id', id).select(APPOINTMENT_SELECT).single())
  return decorate(updated)
}

export async function listPatients() {
  const rows = unwrap(await supabase.from('patients').select('*').order('last_visit', { ascending: false }))
  return rows
}

export async function updatePatientNote(phone, note) {
  return unwrap(await supabase.from('patients').update({ note }).eq('phone', phone).select().maybeSingle())
}

// ——— الإعدادات والإحصاءات ———
export async function getSettings() {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return {}
  return { ...data, openHours: data.open_hours, slotMinutes: data.slot_minutes }
}

export async function saveSettings(patch) {
  return unwrap(await supabase.from('settings').update(patch).eq('id', 1).select().single())
}

export async function getStats() {
  const today = new Date()
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const todayIso = iso(today)
  const weekIso = iso(new Date(today.getTime() + 7 * 86400000))
  const monthIso = iso(new Date(today.getFullYear(), today.getMonth(), 1))

  const [todayRows, pendingRows, weekRows, patientRows] = await Promise.all([
    supabase.from('appointments').select('id, status, time').eq('date', todayIso).neq('status', 'cancelled'),
    supabase.from('appointments').select('id').eq('status', 'pending').gte('date', todayIso),
    supabase.from('appointments').select('id, services(price)').gte('date', todayIso).lte('date', weekIso).neq('status', 'cancelled'),
    supabase.from('patients').select('id, created_at'),
  ])
  const patients = patientRows.data || []
  return {
    todayCount: (todayRows.data || []).length,
    todayConfirmed: (todayRows.data || []).filter((r) => r.status === 'confirmed').length,
    pendingCount: (pendingRows.data || []).length,
    weekCount: (weekRows.data || []).length,
    weekRevenue: (weekRows.data || []).reduce((sum, r) => sum + (r.services?.price || 0), 0),
    newPatients: patients.filter((p) => (p.created_at || '').slice(0, 10) >= monthIso).length,
    totalPatients: patients.length,
  }
}

export async function resetDemoData() {
  return true
}
