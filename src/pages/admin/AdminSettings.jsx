import { useEffect, useState } from 'react'
import { store, mode } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { WEEKDAYS } from '../../lib/helpers.js'
import { IconCheck, IconShield } from '../../components/icons.jsx'
import { IconRefresh } from '../../components/icons-extra.jsx'

export default function AdminSettings() {
  const { data, reload } = useAsync(() => store.getSettings())
  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (data && !form) {
      setForm({
        phone: data.phone || '',
        whatsapp: data.whatsapp || '',
        address: data.address || '',
        openHours: { ...(data.openHours || {}) },
      })
    }
  }, [data, form])

  if (!form) return <div style={{ color: 'var(--muted)' }}>بنجهّز الإعدادات…</div>

  function setHour(day, index, value) {
    const next = { ...form.openHours }
    const range = [...(next[day] || [10, 21])]
    range[index] = Number(value)
    next[day] = range
    setForm({ ...form, openHours: next })
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await store.saveSettings(form)
      setSaved(true)
      reload()
      setTimeout(() => setSaved(false), 2500)
    } finally {
      setBusy(false)
    }
  }

  async function reset() {
    if (!window.confirm('هترجع كل البيانات لحالة العرض الأصلية (المواعيد والخدمات والملاحظات). متأكد؟')) return
    await store.resetDemoData()
    window.location.reload()
  }

  return (
    <form className="settings-grid" onSubmit={save}>
      <div className="panel">
        <div className="panel__head"><h2>بيانات التواصل</h2></div>
        <div className="panel__body">
          <div className="field">
            <label>رقم التليفون (اللي يظهر على الموقع)</label>
            <input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="field">
            <label>رقم واتساب (بصيغة دولية بدون +)</label>
            <input dir="ltr" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
            <p className="field__hint">مثال: 201000000000 — الأزرار في الموقع بتفتح المحادثة على الرقم ده.</p>
          </div>
          <div className="field">
            <label>العنوان</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? 'بنحفظ…' : 'حفظ التعديلات'}
            </button>
            {saved && (
              <span className="pill pill--ok"><IconCheck width="14" height="14" /> تم الحفظ</span>
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="panel">
          <div className="panel__head">
            <h2>مواعيد العمل</h2>
            <div className="panel__actions">
              <span className="pill pill--muted">بتحدد المواعيد المتاحة للحجز</span>
            </div>
          </div>
          <div className="panel__body">
            <div className="hours-editor">
              {[6, 0, 1, 2, 3, 4, 5].map((day) => (
                <div className="hours-editor__row" key={day}>
                  <span>{WEEKDAYS[day]}</span>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={(form.openHours[day] || [10, 21])[0]}
                    onChange={(e) => setHour(day, 0, e.target.value)}
                    aria-label={`بداية ${WEEKDAYS[day]}`}
                  />
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={(form.openHours[day] || [10, 21])[1]}
                    onChange={(e) => setHour(day, 1, e.target.value)}
                    aria-label={`نهاية ${WEEKDAYS[day]}`}
                  />
                </div>
              ))}
            </div>
            <p className="field__hint" style={{ marginTop: 12 }}>
              الأرقام بنظام 24 ساعة (10 = 10 صباحاً، 21 = 9 مساءً).
            </p>
          </div>
        </div>

        <div className="panel">
          <div className="panel__head"><h2>حالة النظام</h2></div>
          <div className="panel__body" style={{ fontSize: 14, lineHeight: 1.9 }}>
            <p style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <IconShield width="17" height="17" style={{ color: 'var(--brand)' }} />
              {mode === 'demo'
                ? 'وضع العرض التجريبي: كل البيانات محفوظة في متصفحك (localStorage).'
                : 'متوصل بـ Supabase: البيانات محفوظة في قاعدة البيانات.'}
            </p>
            {mode === 'demo' && (
              <>
                <p style={{ color: 'var(--muted)' }}>
                  لو مسحت بيانات المتصفح، البيانات هترجع للنسخة الأصلية تلقائياً. لتشغيله بقاعدة بيانات
                  حقيقية، اتبع خطوات ملف README (Supabase).
                </p>
                <button type="button" className="btn btn--ghost btn--sm" style={{ marginTop: 12 }} onClick={reset}>
                  <IconRefresh width="15" height="15" /> إعادة تعيين بيانات العرض
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
