// منطق التوفر: مواعيد المركز، أيام شغل كل أخصائي، أيام قفل المركز، وإجازات الأخصائيين.
// كل الدوال هنا نقية (بتاخد بيانات وبترجّع نتيجة) عشان تتحسب في الحجز وفي لوحة التحكم بنفس الطريقة.

import { CLINIC } from './seed.js'
import { parseISO, minutesOf } from './helpers.js'

// الأيام الافتراضية لو أخصائي مالوش أيام محددة: السبت للخميس
export const DEFAULT_WORK_DAYS = [0, 1, 2, 3, 4, 6]

// مواعيد المركز في يوم معين [بداية، نهاية] بالساعات، أو null لو اليوم مش موجود
export function centreRange(settings, dateIso) {
  const openHours = settings?.openHours || CLINIC.openHours
  const weekday = parseISO(dateIso).getDay()
  const range = openHours?.[weekday]
  return Array.isArray(range) && range.length === 2 ? range : null
}

// هل المركز مقفول في اليوم ده؟ بيرجّع سبب القفل أو null
export function findClosure(closures, dateIso) {
  return (closures || []).find((c) => c.date === dateIso) || null
}

// هل الأخصائي في إجازة في اليوم ده؟ بيرجّع الإجازة أو null
export function findLeave(leaves, doctorId, dateIso) {
  if (!doctorId) return null
  return (
    (leaves || []).find(
      (l) => l.doctor_id === doctorId && dateIso >= l.from && dateIso <= l.to
    ) || null
  )
}

export function workDaysOf(doctor) {
  const days = doctor?.workDays
  return Array.isArray(days) && days.length ? days : DEFAULT_WORK_DAYS
}

// هل الأخصائي بيشتغل في اليوم ده من الأسبوع؟
export function doctorWorksOn(doctor, dateIso) {
  if (!doctor) return false
  return workDaysOf(doctor).includes(parseISO(dateIso).getDay())
}

// ساعات شغل الأخصائي في اليوم ده = تقاطع مواعيد المركز مع ساعاته هو
export function doctorRange(doctor, settings, dateIso) {
  const centre = centreRange(settings, dateIso)
  if (!centre || !doctorWorksOn(doctor, dateIso)) return null
  const [centreStart, centreEnd] = centre
  const [ownStart, ownEnd] = doctor.workHours || [centreStart, centreEnd]
  const start = Math.max(Number(centreStart), Number(ownStart))
  const end = Math.min(Number(centreEnd), Number(ownEnd))
  return end > start ? [start, end] : null
}

// المواعيد المتاحة في نطاق ساعات معين
export function buildSlots(range, slotMinutes) {
  if (!range) return []
  const step = Number(slotMinutes) || CLINIC.slotMinutes
  const out = []
  for (let m = range[0] * 60; m + step <= range[1] * 60; m += step) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
  }
  return out
}

// مواعيد أخصائي معين في يوم معين (فاضية لو المركز مقفول أو هو في إجازة أو مش شغال)
export function slotsForDoctor(doctor, settings, dateIso, closures, leaves) {
  if (!doctor || doctor.active === false) return []
  if (findClosure(closures, dateIso)) return []
  if (findLeave(leaves, doctor.id, dateIso)) return []
  return buildSlots(doctorRange(doctor, settings, dateIso), settings?.slotMinutes)
}

// حالة اليوم بالنسبة للحجز — بتستخدم في شريط الأيام ورسائل التنبيه
// state: open | closed | leave | off
export function dayStatus({ dateIso, settings, closures, leaves, doctor }) {
  const closure = findClosure(closures, dateIso)
  if (closure) return { state: 'closed', closure }
  if (!centreRange(settings, dateIso)) return { state: 'closed', closure: null }
  if (!doctor) return { state: 'open' }
  const leave = findLeave(leaves, doctor.id, dateIso)
  if (leave) return { state: 'leave', leave }
  if (!doctorWorksOn(doctor, dateIso)) return { state: 'off' }
  if (!doctorRange(doctor, settings, dateIso)) return { state: 'off' }
  return { state: 'open' }
}

// هل الميعاد ده جوه ساعات شغل الأخصائي؟
export function timeWithinRange(time, range, durationMinutes = 0) {
  if (!range) return false
  const start = minutesOf(time)
  return start >= range[0] * 60 && start + Number(durationMinutes || 0) <= range[1] * 60
}
