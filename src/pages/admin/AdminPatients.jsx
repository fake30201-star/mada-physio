import { useState } from 'react'
import { store } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { money, relativeDay } from '../../lib/helpers.js'
import { Modal, Empty } from '../../components/admin-ui.jsx'
import { IconSearch, IconWhatsapp, IconPhone } from '../../components/icons.jsx'
import { IconNote } from '../../components/icons-extra.jsx'

export default function AdminPatients() {
  const list = useAsync(() => store.listPatients())
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const rows = (list.data || []).filter(
    (p) => !search || p.name.includes(search) || p.phone.includes(search)
  )

  function openNote(p) {
    setEditing(p)
    setNote(p.note || '')
  }

  async function saveNote() {
    setBusy(true)
    try {
      await store.updatePatientNote(editing.phone, note)
      setEditing(null)
      list.reload()
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="filters">
        <span className="pill pill--muted">{rows.length} مريض</span>
        <div className="search-box">
          <IconSearch width="16" height="16" />
          <input placeholder="ابحث بالاسم أو رقم الموبايل" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {rows.length === 0 && (
        <div className="panel"><Empty>مفيش مرضى مطابقين للبحث.</Empty></div>
      )}

      <div className="patient-grid">
        {rows.map((p) => (
          <div className="patient-card" key={p.id}>
            <div className="patient-card__head">
              <span className="avatar avatar--teal" style={{ width: 44, height: 44, borderRadius: 13, fontSize: 16 }}>
                {p.name.slice(0, 1)}
              </span>
              <div style={{ minWidth: 0 }}>
                <strong style={{ fontSize: 15 }}>{p.name}</strong>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }} dir="ltr">{p.phone}</div>
              </div>
              {p.next_visit && (
                <span className="pill pill--brand" style={{ marginInlineStart: 'auto' }}>
                  القادم {relativeDay(p.next_visit)}
                </span>
              )}
            </div>
            <div className="patient-card__meta">
              <div><span>عدد المواعيد</span><strong>{p.visits ?? 0}</strong></div>
              <div><span>جلسات مكتملة</span><strong>{p.completed ?? 0}</strong></div>
              <div><span>آخر زيارة</span><strong>{p.last_visit ? relativeDay(p.last_visit) : '—'}</strong></div>
              <div><span>إجمالي المدفوع</span><strong>{money(p.total || 0)}</strong></div>
            </div>
            {p.note && <div className="patient-card__note">{p.note}</div>}
            <div className="patient-card__foot">
              <button className="btn btn--ghost btn--sm" onClick={() => openNote(p)}>
                <IconNote width="15" height="15" /> ملاحظة
              </button>
              <a className="btn btn--ghost btn--sm" href={`tel:${p.phone}`}>
                <IconPhone width="15" height="15" />
              </a>
              <a
                className="btn btn--wa btn--sm"
                href={`https://wa.me/${p.phone.replace(/^0/, '20')}`}
                target="_blank"
                rel="noreferrer"
              >
                <IconWhatsapp width="15" height="15" /> واتساب
              </a>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal
          title={`ملاحظة عن ${editing.name}`}
          subtitle="ملاحظات داخلية — مش بتظهر للمريض."
          onClose={() => setEditing(null)}
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>إلغاء</button>
              <button className="btn btn--primary btn--sm" onClick={saveNote} disabled={busy}>
                {busy ? 'بنحفظ…' : 'حفظ الملاحظة'}
              </button>
            </>
          }
        >
          <div className="field">
            <label>الملاحظة</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: حساسية من الوخز الجاف، بيتأخر عن المواعيد، متابعة مع د. خالد…"
              style={{ minHeight: 130 }}
            />
          </div>
        </Modal>
      )}
    </>
  )
}
