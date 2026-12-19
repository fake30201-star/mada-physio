import { useState } from 'react'
import { store } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { money } from '../../lib/helpers.js'
import { Modal, Empty } from '../../components/admin-ui.jsx'
import { IconPlus } from '../../components/icons-extra.jsx'
import { SERVICE_ICONS, IconSpark, IconEdit, IconTrash } from '../../components/icons.jsx'

const EMPTY = {
  name: '', slug: '', short: '', long: '', conditions: '', sessions: '6 – 8 جلسات',
  duration: 45, price: 180, icon: 'spine', active: true,
}

export default function AdminServices() {
  const list = useAsync(() => store.listServices({ includeInactive: true }))
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const rows = list.data || []

  function openNew() {
    setForm(EMPTY)
    setEditing('new')
    setError('')
  }

  function openEdit(s) {
    setForm({
      ...s,
      conditions: (s.conditions || []).join('\n'),
    })
    setEditing(s.id)
    setError('')
  }

  async function save(e) {
    e.preventDefault()
    if (form.name.trim().length < 3) return setError('اكتب اسم الخدمة.')
    setBusy(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price) || 0,
        duration: Number(form.duration) || 45,
        conditions: String(form.conditions || '').split('\n').map((c) => c.trim()).filter(Boolean),
        slug: form.slug || form.name.trim().replace(/\s+/g, '-'),
      }
      if (editing === 'new') await store.createService(payload)
      else await store.updateService(editing, payload)
      setEditing(null)
      list.reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggle(s) {
    await store.updateService(s.id, { active: !s.active })
    list.reload()
  }

  async function remove(s) {
    if (!window.confirm(`حذف خدمة «${s.name}»؟ المواعيد القديمة هتفضل موجودة باسم الخدمة المحذوفة.`)) return
    await store.deleteService(s.id)
    list.reload()
  }

  return (
    <>
      <div className="filters">
        <span className="pill pill--muted">{rows.length} خدمة</span>
        <span className="pill pill--ok">{rows.filter((r) => r.active).length} ظاهرة على الموقع</span>
        <button className="btn btn--primary btn--sm" style={{ marginInlineStart: 'auto' }} onClick={openNew}>
          <IconPlus width="16" height="16" /> إضافة خدمة
        </button>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>الخدمة</th>
                <th>المدة</th>
                <th>الجلسات</th>
                <th>السعر</th>
                <th>على الموقع</th>
                <th style={{ textAlign: 'end' }}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const Icon = SERVICE_ICONS[s.icon] || IconSpark
                return (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="service-card__icon" style={{ width: 34, height: 34, borderRadius: 10 }}>
                          <Icon width="17" height="17" />
                        </span>
                        <div>
                          <strong style={{ fontSize: 14 }}>{s.name}</strong>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>/{s.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="num">{s.duration} د</td>
                    <td style={{ fontSize: 13, color: 'var(--muted)' }}>{s.sessions}</td>
                    <td className="num">{money(s.price)}</td>
                    <td>
                      <button
                        className={`chip ${s.active ? 'chip--active' : ''}`}
                        style={{ padding: '5px 12px', fontSize: 12.5 }}
                        onClick={() => toggle(s)}
                      >
                        {s.active ? 'ظاهرة' : 'مخفية'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button className="icon-btn" onClick={() => openEdit(s)} title="تعديل">
                          <IconEdit width="15" height="15" />
                        </button>
                        <button className="icon-btn icon-btn--bad" onClick={() => remove(s)} title="حذف">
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
        {rows.length === 0 && <Empty>مفيش خدمات — اضغط «إضافة خدمة».</Empty>}
      </div>

      {editing && (
        <Modal
          title={editing === 'new' ? 'خدمة جديدة' : 'تعديل الخدمة'}
          subtitle="التعديلات بتظهر على الموقع على طول."
          onClose={() => setEditing(null)}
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
              <label>اسم الخدمة</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثال: علاج آلام الرقبة" />
            </div>
            <div className="field">
              <label>وصف قصير (يظهر في الكارت)</label>
              <input value={form.short} onChange={(e) => setForm({ ...form, short: e.target.value })} />
            </div>
            <div className="field-row">
              <div className="field">
                <label>السعر (ج.م)</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="field">
                <label>مدة الجلسة (دقيقة)</label>
                <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>عدد الجلسات المتوقع</label>
              <input value={form.sessions} onChange={(e) => setForm({ ...form, sessions: e.target.value })} />
            </div>
            <div className="field">
              <label>الحالات (كل حالة في سطر)</label>
              <textarea
                value={form.conditions}
                onChange={(e) => setForm({ ...form, conditions: e.target.value })}
                placeholder={'ألم أسفل الظهر\nالانزلاق الغضروفي'}
              />
            </div>
            <div className="field">
              <label>الأيقونة</label>
              <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                {Object.keys(SERVICE_ICONS).map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
