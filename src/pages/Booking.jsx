import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { store } from '../lib/store/index.js'
import { useAsync } from '../lib/useAsync.js'
import { useClinic } from '../lib/clinic.js'
import { CLINIC as CLINIC_DEFAULTS } from '../lib/seed.js'
import {
  isoDate, addDays, parseISO, WEEKDAYS, MONTHS, timeLabel, money, minutesOf,
  isValidEgyptPhone, normalizePhone, whatsappLink, formatDate, shortDate,
} from '../lib/helpers.js'
import { dayStatus, slotsForDoctor } from '../lib/availability.js'
import {
  IconCheck, IconCalendar, IconClock, IconWhatsapp, IconArrow, SERVICE_ICONS, IconSpark, IconPhone,
} from '../components/icons.jsx'

const STEPS = ['الخدمة', 'الموعد', 'بياناتك']

// المواعيد المتاحة بقت بتيجي من lib/availability.js:
// مواعيد المركز، ناقص أيام القفل وإجازات الأخصائي وأيامه اللي مش بيشتغل فيها.
const CLOSED_LABEL = { closed: 'مقفول', leave: 'إجازة', off: 'مش شغال' }

export default function Booking() {
  const CLINIC = useClinic()
  const [params] = useSearchParams()
  const { data: services } = useAsync(() => store.listServices())
  const { data: team } = useAsync(() => store.listTeam())
  const { data: settings } = useAsync(() => store.getSettings())
  const { data: closures } = useAsync(() => store.listClosures())
  const { data: leaves } = useAsync(() => store.listLeaves())

  const [step, setStep] = useState(1)
  const [serviceSlug, setServiceSlug] = useState(params.get('service') || '')
  const [doctorId, setDoctorId] = useState(params.get('doctor') || '')
  const [date, setDate] = useState(() => {
    const now = new Date()
    const [, end] = CLINIC_DEFAULTS.openHours[now.getDay()] || [10, 21]
    const tooLate = now.getHours() * 60 + now.getMinutes() > (end - 1) * 60
    return tooLate ? addDays(isoDate(), 1) : isoDate()
  })
  const [time, setTime] = useState('')
  const [taken, setTaken] = useState([])
  const [form, setForm] = useState({ name: '', phone: '', notes: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const service = (services || []).find((s) => s.slug === serviceSlug) || null
  // أخصائيين الخدمة: اللي متسجلين عليها، أو اللي من غير خدمات محددة (يعني بيشتغلوا في كل حاجة)
  const doctorsForService = useMemo(
    () =>
      (team || []).filter(
        (t) => !(t.services || []).length || (t.services || []).includes(serviceSlug)
      ),
    [team, serviceSlug]
  )
  const doctor = (team || []).find((t) => t.id === doctorId) || null
  const dates = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(isoDate(), i)), [])

  const statusOf = (d) => dayStatus({ dateIso: d, settings, closures, leaves, doctor })
  const day = statusOf(date)

  const slots = useMemo(() => {
    if (doctor) return slotsForDoctor(doctor, settings, date, closures, leaves)
    const set = new Set()
    doctorsForService.forEach((d) => {
      slotsForDoctor(d, settings, date, closures, leaves).forEach((t) => set.add(t))
    })
    return [...set].sort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctor, doctorsForService, settings, date, closures, leaves])

  useEffect(() => {
    let alive = true
    async function load() {
      if (!serviceSlug) return
      if (doctorId) {
        const list = await store.takenSlots(date, doctorId)
        if (alive) setTaken(list)
        return
      }
      const docs = doctorsForService
      if (!docs.length) {
        if (alive) setTaken([])
        return
      }
      const lists = await Promise.all(docs.map((d) => store.takenSlots(date, d.id)))
      const counts = {}
      lists.forEach((l) => l.forEach((t) => { counts[t] = (counts[t] || 0) + 1 }))
      // الميعاد بيتقفل بس لو كل الأخصائيين اللي بيشتغلوا اليوم ده محجوزين فيه
      const working = docs.filter((d) => slotsForDoctor(d, settings, date, closures, leaves).length > 0)
      const need = Math.max(working.length, 1)
      if (alive) setTaken(Object.keys(counts).filter((t) => counts[t] >= need))
    }
    load()
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, doctorId, serviceSlug, doctorsForService, settings, closures, leaves])

  // لو اليوم المختار اتقفل أو الأخصائي مش شغال فيه، ننقل لأول يوم متاح
  useEffect(() => {
    if (!settings) return
    if (statusOf(date).state === 'open') return
    const next = dates.find((d) => statusOf(d).state === 'open')
    if (next) setDate(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, closures, leaves, settings])

  useEffect(() => { setTime('') }, [date, doctorId])

  function pickService(s) {
    setServiceSlug(s.slug)
    setDoctorId('')
    setStep(2)
  }

  function submit(e) {
    e.preventDefault()
    setError('')
    if (form.name.trim().length < 3) return setError('اكتب الاسم بالكامل (3 حروف على الأقل).')
    if (!isValidEgyptPhone(form.phone)) return setError('رقم الموبايل مش صحيح — اكتبه بالشكل 01012345678.')
    if (!time) return setError('اختار ميعاد من المواعيد المتاحة.')
    setSubmitting(true)
    store
      .createAppointment({
        patient_name: form.name,
        phone: normalizePhone(form.phone),
        service_id: service.id,
        doctor_id: doctorId,
        date,
        time,
        notes: form.notes,
      })
      .then((appt) => {
        setResult(appt)
        window.scrollTo({ top: 0 })
      })
      .catch((err) => setError(err.message || 'حصلت مشكلة، جرّب تاني.'))
      .finally(() => setSubmitting(false))
  }

  function reset() {
    setResult(null)
    setStep(1)
    setServiceSlug('')
    setDoctorId('')
    setTime('')
    setForm({ name: '', phone: '', notes: '' })
  }

  const todayIso = isoDate()

  if (result) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 640 }}>
          <div className="booking-card success">
            <span className="success__icon"><IconCheck width="30" height="30" /></span>
            <h2>تم استلام حجزك</h2>
            <p>
              وصلنا طلب حجزك، والمركز هيتواصل معاك على {result.phone} في خلال ساعة لتأكيد الموعد.
            </p>
            <div className="success__ref">
              <span>رقم الحجز</span> {result.ref}
            </div>
            <div className="summary" style={{ textAlign: 'start', marginBottom: 20 }}>
              <div className="summary__row"><span>الخدمة</span><strong>{result.service_name}</strong></div>
              <div className="summary__row"><span>الأخصائي</span><strong>{result.doctor_name}</strong></div>
              <div className="summary__row"><span>الموعد</span><strong>{WEEKDAYS[parseISO(result.date).getDay()]} {parseISO(result.date).getDate()} {MONTHS[parseISO(result.date).getMonth()]} — {timeLabel(result.time)}</strong></div>
              <div className="summary__row"><span>الحالة</span><strong style={{ color: 'var(--warn)' }}>في انتظار التأكيد</strong></div>
            </div>
            <div className="success__actions">
              <a
                className="btn btn--wa"
                href={whatsappLink(
                  CLINIC.whatsapp,
                  `مرحباً، حجزت موعد برقم ${result.ref} — ${result.service_name} يوم ${result.date} الساعة ${result.time}`
                )}
              >
                <IconWhatsapp width="18" height="18" /> أكّد على واتساب
              </a>
              <button className="btn btn--ghost" onClick={reset}>حجز موعد تاني</button>
              <Link className="btn btn--ghost" to="/">الرجوع للرئيسية</Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">الرئيسية</Link> <span>/</span> <span>حجز موعد</span>
          </div>
          <h1>احجز موعدك في دقيقة</h1>
          <p>اختار الخدمة والوقت اللي يناسبك، وهنأكد الحجز على واتساب.</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container booking-layout">
          <div className="booking-card">
            <div className="stepper">
              {STEPS.map((label, i) => (
                <div key={label} style={{ display: 'contents' }}>
                  <div
                    className={`stepper__item ${step === i + 1 ? 'stepper__item--active' : ''} ${step > i + 1 ? 'stepper__item--done' : ''}`}
                  >
                    <span className="stepper__num">{step > i + 1 ? <IconCheck width="14" height="14" /> : i + 1}</span>
                    <span className="stepper__label">{label}</span>
                  </div>
                  {i < STEPS.length - 1 && <span className="stepper__line" />}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="booking-step">
                <h2>اختار الخدمة</h2>
                <p>مش متأكد؟ اختار «تقييم أول» والأخصائي هيحدد لك الخدمة المناسبة.</p>
                <div className="option-grid">
                  {(services || []).map((s) => {
                    const Icon = SERVICE_ICONS[s.icon] || IconSpark
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`option ${serviceSlug === s.slug ? 'option--selected' : ''}`}
                        onClick={() => pickService(s)}
                      >
                        <span className="option__icon"><Icon width="20" height="20" /></span>
                        <span>
                          <strong>{s.name}</strong>
                          <small>{s.duration} دقيقة · {s.sessions}</small>
                        </span>
                        <span className="option__price">{money(s.price)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 2 && service && (
              <div className="booking-step">
                <h2>اختار الموعد</h2>
                <p>{service.name} — الجلسة {service.duration} دقيقة.</p>

                {doctorsForService.length > 0 && (
                  <div className="field">
                    <label>الأخصائي</label>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className={`chip ${!doctorId ? 'chip--active' : ''}`}
                        onClick={() => setDoctorId('')}
                      >
                        أي أخصائي متاح
                      </button>
                      {doctorsForService.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          className={`chip ${doctorId === d.id ? 'chip--active' : ''}`}
                          onClick={() => setDoctorId(d.id)}
                        >
                          {d.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="field">
                  <label>اليوم</label>
                  <div className="date-strip">
                    {dates.map((d) => {
                      const dd = parseISO(d)
                      const st = statusOf(d)
                      const blocked = st.state !== 'open'
                      return (
                        <button
                          key={d}
                          type="button"
                          disabled={blocked}
                          className={`date-chip ${date === d ? 'date-chip--selected' : ''} ${blocked ? 'date-chip--blocked' : ''}`}
                          onClick={() => setDate(d)}
                          title={blocked ? CLOSED_LABEL[st.state] : undefined}
                        >
                          <span className="date-chip__day">{d === todayIso ? 'النهارده' : WEEKDAYS[dd.getDay()]}</span>
                          <span className="date-chip__num">{dd.getDate()}</span>
                          <span className="date-chip__month">{blocked ? CLOSED_LABEL[st.state] : MONTHS[dd.getMonth()]}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {day.state === 'closed' && (
                  <div className="form-error" style={{ marginBottom: 16 }}>
                    المركز مقفول يوم {formatDate(date)}
                    {day.closure?.reason ? ` (${day.closure.reason})` : ''} — اختار يوم تاني.
                  </div>
                )}
                {day.state === 'leave' && (
                  <div className="form-error" style={{ marginBottom: 16 }}>
                    {doctor?.name} في إجازة من {shortDate(day.leave.from)} لـ {shortDate(day.leave.to)} — اختار يوم تاني أو أخصائي تاني.
                  </div>
                )}
                {day.state === 'off' && (
                  <div className="form-error" style={{ marginBottom: 16 }}>
                    {doctor?.name} مش بيشتغل يوم {WEEKDAYS[parseISO(date).getDay()]} — اختار يوم تاني.
                  </div>
                )}

                <div className="field">
                  <label>الميعاد</label>
                  {day.state !== 'open' ? (
                    <div className="slots" style={{ opacity: 0.5 }}>
                      <span className="slots-note" style={{ margin: 0 }}>
                        مفيش مواعيد في اليوم ده.
                      </span>
                    </div>
                  ) : (
                    <div className="slots">
                      {slots.map((s) => {
                        const isPast = date === todayIso && minutesOf(s) < new Date().getHours() * 60 + new Date().getMinutes() + 60
                        const isTaken = taken.includes(s)
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={isTaken || isPast}
                            className={`slot ${time === s ? 'slot--selected' : ''}`}
                            onClick={() => setTime(s)}
                          >
                            {timeLabel(s)}
                          </button>
                        )
                      })}
                    </div>
                  )}
                  {day.state === 'open' && slots.every((s) => taken.includes(s) || (date === todayIso && minutesOf(s) < new Date().getHours() * 60 + new Date().getMinutes() + 60)) && (
                    <div className="form-error" style={{ marginTop: 12 }}>
                      مفيش مواعيد فاضية في اليوم ده. جرّب يوم تاني، أو كلّمنا على واتساب ونشوف بديل.
                    </div>
                  )}
                  <p className="slots-note">
                    المواعيد المشطوبة محجوزة بالفعل. لو مفيش ميعاد يناسبك كلّمنا على واتساب ونشوف بديل.
                  </p>
                </div>

                <div className="booking-nav">
                  <button className="btn btn--ghost" onClick={() => setStep(1)}>رجوع</button>
                  <button className="btn btn--primary" disabled={!time} onClick={() => setStep(3)}>
                    كمل بياناتك <IconArrow width="17" height="17" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && service && (
              <form className="booking-step" onSubmit={submit}>
                <h2>بياناتك</h2>
                <p>عشان نقدر نأكد الموعد ونبعتلك تفاصيل الوصول.</p>
                {error && <div className="form-error">{error}</div>}
                <div className="field">
                  <label htmlFor="name">الاسم بالكامل</label>
                  <input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="مثال: محمد أحمد"
                    autoComplete="name"
                  />
                </div>
                <div className="field">
                  <label htmlFor="phone">رقم الموبايل</label>
                  <input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="01012345678"
                    inputMode="tel"
                    dir="ltr"
                    style={{ textAlign: 'start' }}
                    autoComplete="tel"
                  />
                  <p className="field__hint">هنبعت رسالة تأكيد على الرقم ده.</p>
                </div>
                <div className="field">
                  <label htmlFor="notes">ملاحظات (اختياري)</label>
                  <textarea
                    id="notes"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="لو معاك أشعة أو تقارير، أو بتشتكي من حاجة معينة اكتبها هنا."
                  />
                </div>
                <div className="booking-nav">
                  <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}>رجوع</button>
                  <button type="submit" className="btn btn--primary" disabled={submitting}>
                    {submitting ? 'بنحجز…' : 'تأكيد الحجز'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="summary">
            <h3>ملخص الحجز</h3>
            <div className="summary__row">
              <span>الخدمة</span>
              <strong>{service ? service.name : 'لسه متحددتش'}</strong>
            </div>
            <div className="summary__row">
              <span>الأخصائي</span>
              <strong>{doctor ? doctor.name : 'أي أخصائي متاح'}</strong>
            </div>
            <div className="summary__row">
              <span>اليوم</span>
              <strong>{date ? `${WEEKDAYS[parseISO(date).getDay()]} ${parseISO(date).getDate()} ${MONTHS[parseISO(date).getMonth()]}` : '—'}</strong>
            </div>
            <div className="summary__row">
              <span>الميعاد</span>
              <strong>{time ? timeLabel(time) : '—'}</strong>
            </div>
            <div className="summary__total">
              <span>سعر الجلسة</span>
              <strong>{service ? money(service.price) : '—'}</strong>
            </div>
            <p className="summary__note">
              الدفع في المركز كاش. لو محتاج تلغي أو تأجل، كلّمنا قبل الموعد بـ 6 ساعات على الأقل.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
              <a className="btn btn--ghost btn--sm" href={`tel:${CLINIC.phone}`}>
                <IconPhone width="16" height="16" /> <span className="num-ltr">{CLINIC.phoneDisplay}</span>
              </a>
              <a className="btn btn--wa btn--sm" href={whatsappLink(CLINIC.whatsapp, 'عايز أحجز موعد')}>
                <IconWhatsapp width="16" height="16" /> واتساب
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
