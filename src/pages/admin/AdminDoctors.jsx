import { useState } from 'react'
import { store } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { WEEKDAYS, timeLabel } from '../../lib/helpers.js'
import { workDaysOf } from '../../lib/availability.js'
import { Modal, Empty } from '../../components/admin-ui.jsx'
import { IconPlus } from '../../components/icons-extra.jsx'
import { IconEdit, IconTrash, IconStar } from '../../components/icons.jsx'

// ترتيب الأيام في الاختيار: السبت الأول زي إعدادات مواعيد العمل
const DAY_ORDER = [6, 0, 1, 2, 3, 4, 5]
const COLORS = ['teal', 'plum', 'clay', 'sun', 'rose']

const EMPTY = {
  name: '',
  role: '',
  years: 5,
  initials: '',
  color: 'teal',
  bio: '',
  tags: '',
  services: [],
  workDays: [0, 1, 2, 3, 4, 6],
  workHours: [10, 21],
  active: true,
}

export default function AdminDoctors() {
  const list = useAsync(() => store.listDoctors({ includeInactive: true }))
  const services = useAsync(() => store.listServices({ includeInactive: true }))
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const rows = list.data || []
  const allServices = services.data || []

  function openNew() {
    setForm(EMPTY)
    setEditing('new')
    setError('')
  }

  function openEdit(d) {
    setForm({
      ...EMPTY,
      ...d,
      tags: (d.tags || []).join('، '),
      services: d.services || [],
      workDays: workDaysOf(d),
      workHours: d.workHours || [10, 21],
    })
    setEditing(d.id)
    setError('')
  }

  function toggleDay(day) {
    const has = form.workDays.includes(day)
    setForm({
      ...form,
      workDays: has ? form.workDays.filter((d) => d !== day) : [...form.workDays, day].sort(),
    })
  }

  function toggleService(slug) {
    const has = form.services.includes(slug)
    setForm({
      ...form,
      services: has ? form.services.filter((s) => s !== slug) : [...form.services, slug],
    })
  }

  async function save(e) {
    e && e.preventDefault()
    if (form.name.trim().length < 4) return setError('اكتب اسم الأخصائي زي ما يظهر على الموقع.')
    if (!form.workDays.length) return setError('اختار يوم واحد على الأقل بيشتغل فيه.')
    if (Number(form.workHours[0]) >= Number(form.workHours[1])) return setError('ميعاد النهاية لازم يكون بعد البداية.')
    setBusy(true)
    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        years: Number(form.years) || 0,
        initials: form.initials.trim(),
        color: form.color,
        bio: form.bio.trim(),
        tags: String(form.tags || '')
          .split(/[،,\n]/)
          .map((t) => t.trim())
          .filter(Boolean),
        services: form.services,
        workDays: form.workDays,
        workHours: [Number(form.workHours[0]), Number(form.workHours[1])],
        active: form.active !== false,
      }
      if (editing === 'new') await store.createDoctor(payload)
      else await store.updateDoctor(editing, payload)
      setEditing(null)
      list.reload()
    } catch (err) {
      setError(err.message || 'حصلت مشكلة في الحفظ.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleActive(d) {
    await store.updateDoctor(d.id, { active: d.active === false })
    list.reload()
  }

  async function remove(d) {
    if (
      !window.confirm(
        `حذف ${d.name}؟ المواعيد القديمة هتفضل موجودة، وهتظهر «أي أخصائي متاح»، وإجازاته هتتشال معاه.`
      )
    )
      return
    await store.deleteDoctor(d.id)
    list.reload()
  }

  return (
    <>
      <div className="filters">
        <span className="pill pill--muted">{rows.length} أخصائي</span>
        <span className="pill pill--ok">{rows.filter((r) => r.active !== false).length} ظاهرين على الموقع</span>
        <button className="btn btn--primary btn--sm" style={{ marginInlineStart: 'auto' }} onClick={openNew}>
          <IconPlus width="16" height="16" /> إضافة أخصائي
        </button>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="table table--cards">
            <thead>
              <tr>
                <th>الأخصائي</th>
                <th>أيام الشغل</th>
                <th>الساعات</th>
                <th>الخدمات</th>
                <th>على الموقع</th>
                <th style={{ textAlign: 'end' }}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const days = workDaysOf(d)
                return (
                  <tr key={d.id}>
                    <td data-label="">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`avatar avatar--${d.color || 'teal'}`} style={{ width: 38, height: 38, fontSize: 14 }}>
                          {d.initials}
                        </span>
                        <div>
                          <strong style={{ fontSize: 14 }}>{d.name}</strong>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{d.role || 'بدون تخصص مكتوب'}</div>
                        </div>
                      </div>
                    </td>
                    <td data-label="أيام الشغل">
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 190 }}>
                        {DAY_ORDER.filter((day) => days.includes(day)).map((day) => (
                          <span className="day-dot" key={day}>{WEEKDAYS[day]}</span>
                        ))}
                      </div>
                    </td>
                    <td className="num" data-label="الساعات" style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                      {timeLabel(`${String(d.workHours?.[0] ?? 10).padStart(2, '0')}:00`)} – {timeLabel(`${String(d.workHours?.[1] ?? 21).padStart(2, '0')}:00`)}
                    </td>
                    <td data-label="الخدمات" style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {(d.services || []).length
                        ? (d.services || [])
                            .map((slug) => allServices.find((s) => s.slug === slug)?.name || slug)
                            .slice(0, 2)
                            .join('، ') + ((d.services || []).length > 2 ? ` +${d.services.length - 2}` : '')
                        : 'كل الخدمات'}
                    </td>
                    <td data-label="على الموقع">
                      <button
                        className={`chip ${d.active !== false ? 'chip--active' : ''}`}
                        style={{ padding: '5px 12px', fontSize: 12.5 }}
                        onClick={() => toggleActive(d)}
                      >
                        {d.active !== false ? 'ظاهر' : 'موقوف'}
                      </button>
                    </td>
                    <td data-label="إجراءات">
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button className="icon-btn" onClick={() => openEdit(d)} title="تعديل">
                          <IconEdit width="15" height="15" />
                        </button>
                        <button className="icon-btn icon-btn--bad" onClick={() => remove(d)} title="حذف">
                          <IconTrash width="15" height="15" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <Empty>مفيش أخصائيين — اضغط «إضافة أخصائي».</Empty>}
      </div>

      <p className="field__hint" style={{ marginTop: 14 }}>
        الأخصائي الموقوف بيختفي من صفحة الفريق ومن اختيارات الحجز، لكن مواعيده القديمة بتفضل في السجل.
      </p>

      {editing && (
        <Modal
          title={editing === 'new' ? 'أخصائي جديد' : 'تعديل بيانات الأخصائي'}
          subtitle="الاسم والتخصص والصورة الرمزية وأيام الشغل بتظهر على الموقع على طول."
          onClose={() => setEditing(null)}
          wide
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>إلغاء</button>
              <button className="btn btn--primary btn--sm" onClick={save} disabled={busy}>
                {busy ? 'بنحفظ…' : 'حفظ'}
              </button>
            </>
          }
        >
          <form onSubmit={save}>
            {error && <div className="form-error">{error}</div>}
            <div className="field">
              <label>الاسم على الموقع</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثال: د. هدى سمير" />
            </div>
            <div className="field">
              <label>التخصص</label>
              <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="مثال: أخصائية علاج طبيعي للأطفال" />
            </div>
            <div className="field-row">
              <div className="field">
                <label>سنين الخبرة</label>
                <input type="number" min="0" value={form.years} onChange={(e) => setForm({ ...form, years: e.target.value })} />
              </div>
              <div className="field">
                <label>الحروف الأولى (الصورة الرمزية)</label>
                <input value={form.initials} onChange={(e) => setForm({ ...form, initials: e.target.value })} placeholder="هس" maxLength={2} />
              </div>
            </div>
            <div className="field">
              <label>لون الصورة الرمزية</label>
              <div className="day-picker">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${form.color === c ? 'chip--active' : ''}`}
                    onClick={() => setForm({ ...form, color: c })}
                  >
                    <span className={`avatar avatar--${c}`} style={{ width: 20, height: 20, fontSize: 10, display: 'inline-grid', verticalAlign: 'middle' }}>
                      {form.initials || 'م'}
                    </span>{' '}
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>نبذة قصيرة</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div className="field">
              <label>وسوم (بينهم فاصلة)</label>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="قاع الحوض، ما بعد الولادة" />
            </div>
            <div className="field">
              <label>الخدمات اللي بيشتغل عليها</label>
              <div className="day-picker">
                {allServices.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`chip ${form.services.includes(s.slug) ? 'chip--active' : ''}`}
                    onClick={() => toggleService(s.slug)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <p className="field__hint">لو مفيش ولا خدمة محددة، بيظهر في كل الخدمات.</p>
            </div>
            <div className="field">
              <label>أيام الشغل</label>
              <div className="day-picker">
                {DAY_ORDER.map((day) => (
                  <button
                    key={day}
                    type="button"
                    className={`chip ${form.workDays.includes(day) ? 'chip--active' : ''}`}
                    onClick={() => toggleDay(day)}
                  >
                    {WEEKDAYS[day]}
                  </button>
                ))}
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>من الساعة (24 ساعة)</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={form.workHours[0]}
                  onChange={(e) => setForm({ ...form, workHours: [Number(e.target.value), form.workHours[1]] })}
                />
              </div>
              <div className="field">
                <label>لحد الساعة</label>
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={form.workHours[1]}
                  onChange={(e) => setForm({ ...form, workHours: [form.workHours[0], Number(e.target.value)] })}
                />
              </div>
            </div>
            <p className="field__hint">
              ساعات الأخصائي بتتقاطع مع مواعيد عمل المركز، يعني مفيش مواعيد برّه الاتنين.
            </p>
            <div className="field">
              <label>الحالة</label>
              <button
                type="button"
                className={`chip ${form.active !== false ? 'chip--active' : ''}`}
                onClick={() => setForm({ ...form, active: form.active === false })}
              >
                {form.active !== false ? 'ظاهر على الموقع' : 'موقوف'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
