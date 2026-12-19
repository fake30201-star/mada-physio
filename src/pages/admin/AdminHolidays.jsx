import { useState } from 'react'
import { store } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { isoDate, addDays, formatDate, shortDate, parseISO } from '../../lib/helpers.js'
import { Empty } from '../../components/admin-ui.jsx'
import { IconPlus, IconPalm } from '../../components/icons-extra.jsx'
import { IconTrash } from '../../components/icons.jsx'

const today = () => isoDate()

function daysBetween(from, to) {
  const a = parseISO(from).getTime()
  const b = parseISO(to).getTime()
  return Math.round((b - a) / 86400000) + 1
}

export default function AdminHolidays() {
  const closures = useAsync(() => store.listClosures())
  const leaves = useAsync(() => store.listLeaves())
  const doctors = useAsync(() => store.listDoctors({ includeInactive: true }))

  const [closureForm, setClosureForm] = useState({ date: addDays(today(), 1), reason: '' })
  const [closureError, setClosureError] = useState('')
  const [busyClosure, setBusyClosure] = useState(false)

  const [leaveForm, setLeaveForm] = useState({ doctor_id: '', from: addDays(today(), 1), to: addDays(today(), 3), reason: '' })
  const [leaveError, setLeaveError] = useState('')
  const [busyLeave, setBusyLeave] = useState(false)

  const closureRows = closures.data || []
  const leaveRows = leaves.data || []
  const doctorRows = doctors.data || []

  const doctorName = (id) => doctorRows.find((d) => d.id === id)?.name || 'أخصائي محذوف'

  async function addClosure(e) {
    e.preventDefault()
    setClosureError('')
    if (!closureForm.date) return setClosureError('اختار التاريخ.')
    setBusyClosure(true)
    try {
      await store.createClosure({ date: closureForm.date, reason: closureForm.reason.trim() })
      setClosureForm({ date: addDays(closureForm.date, 1), reason: '' })
      closures.reload()
    } catch (err) {
      setClosureError(err.message || 'حصلت مشكلة.')
    } finally {
      setBusyClosure(false)
    }
  }

  async function removeClosure(c) {
    if (!window.confirm(`نشيل قفل يوم ${formatDate(c.date)}؟ المواعيد اللي فيه هترجع تظهر.`)) return
    await store.deleteClosure(c.id)
    closures.reload()
  }

  async function addLeave(e) {
    e.preventDefault()
    setLeaveError('')
    if (!leaveForm.doctor_id) return setLeaveError('اختار الأخصائي.')
    if (!leaveForm.from || !leaveForm.to) return setLeaveError('اختار تاريخ البداية والنهاية.')
    if (leaveForm.to < leaveForm.from) return setLeaveError('تاريخ النهاية قبل البداية.')
    setBusyLeave(true)
    try {
      await store.createLeave({
        doctor_id: leaveForm.doctor_id,
        from: leaveForm.from,
        to: leaveForm.to,
        reason: leaveForm.reason.trim(),
      })
      setLeaveForm({ ...leaveForm, reason: '' })
      leaves.reload()
    } catch (err) {
      setLeaveError(err.message || 'حصلت مشكلة.')
    } finally {
      setBusyLeave(false)
    }
  }

  async function removeLeave(l) {
    if (!window.confirm(`نشيل إجازة ${doctorName(l.doctor_id)} من ${shortDate(l.from)} لـ ${shortDate(l.to)}؟`)) return
    await store.deleteLeave(l.id)
    leaves.reload()
  }

  return (
    <>
      <div className="filters">
        <span className="pill pill--muted">
          <IconPalm width="14" height="14" /> {closureRows.length} يوم مقفول
        </span>
        <span className="pill pill--muted">{leaveRows.length} إجازة أخصائي</span>
        <span className="pill pill--warn">الأيام دي بتتشال من الحجز أوتوماتيك</span>
      </div>

      <div className="settings-grid">
        <div className="panel">
          <div className="panel__head">
            <h2>قفل المركز في يوم</h2>
            <div className="panel__actions">
              <span className="pill pill--muted">عطلة رسمية، صيانة، أو إجازة جماعية</span>
            </div>
          </div>
          <div className="panel__body">
            <form onSubmit={addClosure}>
              {closureError && <div className="form-error">{closureError}</div>}
              <div className="field">
                <label>التاريخ</label>
                <input
                  type="date"
                  value={closureForm.date}
                  onChange={(e) => setClosureForm({ ...closureForm, date: e.target.value })}
                />
                <p className="field__hint">{closureForm.date ? formatDate(closureForm.date, { withYear: true }) : '—'}</p>
              </div>
              <div className="field">
                <label>السبب (اختياري، بيظهر للمريض)</label>
                <input
                  value={closureForm.reason}
                  onChange={(e) => setClosureForm({ ...closureForm, reason: e.target.value })}
                  placeholder="مثال: عيد المركز — إجازة رسمية"
                />
              </div>
              <button className="btn btn--primary btn--sm" disabled={busyClosure}>
                <IconPlus width="15" height="15" /> {busyClosure ? 'بنضيف…' : 'قفل اليوم'}
              </button>
            </form>

            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>اليوم</th>
                    <th>السبب</th>
                    <th style={{ textAlign: 'end' }}>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {closureRows.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong style={{ fontSize: 13.5 }}>{formatDate(c.date)}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }} className="num">{c.date}</div>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--muted)' }}>{c.reason || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button className="icon-btn icon-btn--bad" onClick={() => removeClosure(c)} title="شيل القفل">
                            <IconTrash width="15" height="15" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {closureRows.length === 0 && <Empty>مفيش أيام مقفولة.</Empty>}
          </div>
        </div>

        <div className="panel">
          <div className="panel__head">
            <h2>إجازة أخصائي</h2>
            <div className="panel__actions">
              <span className="pill pill--muted">من تاريخ لتاريخ</span>
            </div>
          </div>
          <div className="panel__body">
            <form onSubmit={addLeave}>
              {leaveError && <div className="form-error">{leaveError}</div>}
              <div className="field">
                <label>الأخصائي</label>
                <select
                  value={leaveForm.doctor_id}
                  onChange={(e) => setLeaveForm({ ...leaveForm, doctor_id: e.target.value })}
                >
                  <option value="">اختار أخصائي…</option>
                  {doctorRows.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}{d.active === false ? ' (موقوف)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>من</label>
                  <input
                    type="date"
                    value={leaveForm.from}
                    onChange={(e) => setLeaveForm({ ...leaveForm, from: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>لـ</label>
                  <input
                    type="date"
                    value={leaveForm.to}
                    onChange={(e) => setLeaveForm({ ...leaveForm, to: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>السبب (اختياري)</label>
                <input
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  placeholder="مثال: إجازة سنوية"
                />
              </div>
              <button className="btn btn--primary btn--sm" disabled={busyLeave}>
                <IconPlus width="15" height="15" /> {busyLeave ? 'بنضيف…' : 'إضافة إجازة'}
              </button>
            </form>

            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>الأخصائي</th>
                    <th>الفترة</th>
                    <th>أيام</th>
                    <th style={{ textAlign: 'end' }}>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveRows.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <strong style={{ fontSize: 13.5 }}>{doctorName(l.doctor_id)}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{l.reason || '—'}</div>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                        {shortDate(l.from)} → {shortDate(l.to)}
                      </td>
                      <td className="num">{daysBetween(l.from, l.to)}</td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button className="icon-btn icon-btn--bad" onClick={() => removeLeave(l)} title="شيل الإجازة">
                            <IconTrash width="15" height="15" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {leaveRows.length === 0 && <Empty>مفيش إجازات مسجلة.</Empty>}
          </div>
        </div>
      </div>
    </>
  )
}
