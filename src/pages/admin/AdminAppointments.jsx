import { useState } from 'react'
import { store } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { isoDate, addDays, money, timeLabel, relativeDay } from '../../lib/helpers.js'
import ApptRow from '../../components/ApptRow.jsx'
import { Empty, Modal, StatusPill } from '../../components/admin-ui.jsx'
import { IconSearch, IconWhatsapp, IconPhone } from '../../components/icons.jsx'

const STATUS_TABS = [
  { key: 'all', label: 'الكل' },
  { key: 'pending', label: 'معلّق' },
  { key: 'confirmed', label: 'مؤكد' },
  { key: 'done', label: 'تمت' },
  { key: 'cancelled', label: 'ملغي' },
]

const RANGES = [
  { key: 'today', label: 'النهارده' },
  { key: 'tomorrow', label: 'بكرة' },
  { key: 'week', label: 'الأسبوع' },
  { key: 'all', label: 'كل المواعيد' },
]

export default function AdminAppointments() {
  const [status, setStatus] = useState('all')
  const [range, setRange] = useState('week')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const today = isoDate()

  const from = range === 'today' || range === 'tomorrow' ? (range === 'today' ? today : addDays(today, 1)) : range === 'week' ? today : null
  const to = range === 'today' ? today : range === 'tomorrow' ? addDays(today, 1) : range === 'week' ? addDays(today, 6) : null

  const list = useAsync(
    () => store.listAppointments({ status, from, to, search }),
    [status, from, to, search]
  )

  async function setApptStatus(appt, next) {
    await store.setAppointmentStatus(appt.id, next)
    list.reload()
    if (selected?.id === appt.id) setSelected({ ...selected, status: next })
  }

  const rows = list.data || []

  return (
    <>
      <div className="filters">
        {STATUS_TABS.map((t) => (
          <button key={t.key} className={`chip ${status === t.key ? 'chip--active' : ''}`} onClick={() => setStatus(t.key)}>
            {t.label}
          </button>
        ))}
        <span style={{ width: 1, height: 24, background: 'var(--line)', margin: '0 4px' }} />
        {RANGES.map((r) => (
          <button key={r.key} className={`chip ${range === r.key ? 'chip--active' : ''}`} onClick={() => setRange(r.key)}>
            {r.label}
          </button>
        ))}
        <div className="search-box">
          <IconSearch width="16" height="16" />
          <input
            placeholder="ابحث بالاسم أو الرقم أو رقم الحجز"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="panel">
        <div className="panel__head">
          <h2>المواعيد</h2>
          <div className="panel__actions">
            <span className="pill pill--muted">{rows.length} موعد</span>
          </div>
        </div>
        {rows.length === 0 && <Empty>مفيش مواعيد مطابقة للفلتر ده.</Empty>}
        <div className="appt-list">
          {rows.map((a) => (
            <div key={a.id} onClick={() => setSelected(a)} style={{ cursor: 'pointer' }}>
              <ApptRow appt={a} onStatus={setApptStatus} showDate />
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <Modal
          title={selected.patient_name}
          subtitle={`حجز ${selected.ref} · ${selected.service_name}`}
          onClose={() => setSelected(null)}
          footer={
            <>
              <a className="btn btn--ghost btn--sm" href={`tel:${selected.phone}`}>
                <IconPhone width="15" height="15" /> اتصال
              </a>
              <a className="btn btn--wa btn--sm" href={`https://wa.me/${selected.phone.replace(/^0/, '20')}`} target="_blank" rel="noreferrer">
                <IconWhatsapp width="15" height="15" /> واتساب
              </a>
              {selected.status === 'pending' && (
                <button className="btn btn--primary btn--sm" onClick={() => setApptStatus(selected, 'confirmed')}>
                  تأكيد الحجز
                </button>
              )}
              {selected.status === 'confirmed' && (
                <button className="btn btn--primary btn--sm" onClick={() => setApptStatus(selected, 'done')}>
                  تمت الجلسة
                </button>
              )}
            </>
          }
        >
          <div style={{ display: 'grid', gap: 10, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>الحالة</span>
              <StatusPill status={selected.status} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>الموعد</span>
              <strong>{relativeDay(selected.date)} — {timeLabel(selected.time)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>الأخصائي</span>
              <strong>{selected.doctor_name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>السعر</span>
              <strong>{money(selected.service_price)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>الموبايل</span>
              <strong dir="ltr">{selected.phone}</strong>
            </div>
            {selected.notes && (
              <div style={{ marginTop: 6, background: 'var(--paper)', borderRadius: 10, padding: '10px 12px', lineHeight: 1.8 }}>
                <span style={{ color: 'var(--muted)', display: 'block', marginBottom: 4, fontSize: 12.5 }}>ملاحظات المريض</span>
                {selected.notes}
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
