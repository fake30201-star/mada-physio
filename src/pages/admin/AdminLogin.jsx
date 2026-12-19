import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { store, mode } from '../../lib/store/index.js'
import { DEMO_ADMIN } from '../../lib/store/demo.js'
import { CLINIC } from '../../lib/seed.js'
import { IconCheck, IconArrow } from '../../components/icons.jsx'

export default function AdminLogin() {
  const [email, setEmail] = useState(mode === 'demo' ? DEMO_ADMIN.email : '')
  const [password, setPassword] = useState(mode === 'demo' ? DEMO_ADMIN.password : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await store.signIn(email, password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'حصلت مشكلة في الدخول')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-art">
        <div className="login-art__grid" />
        <div className="login-art__brand">
          <span className="brand-mark">
            <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
              <path d="M6 24c3-1 5-4 6-8s4-6 7-5" fill="none" stroke="#F3E7D3" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="22" cy="10" r="2.6" fill="#E2A75B" />
            </svg>
          </span>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 17 }}>مركز مدى</div>
            <div style={{ color: 'rgba(255,255,255,.5)', fontSize: 11.5 }}>لوحة إدارة المركز</div>
          </div>
        </div>
        <div>
          <h2>كل مواعيد المركز،<br />في شاشة واحدة.</h2>
          <p>أكّد الحجوزات، أضف خدمات، وتابع مرضاك — من الموبايل أو الكمبيوتر.</p>
          <ul className="login-art__list">
            <li><IconCheck width="17" height="17" /> مواعيد النهارده وتأكيدها بضغطة</li>
            <li><IconCheck width="17" height="17" /> إدارة الخدمات والأسعار</li>
            <li><IconCheck width="17" height="17" /> ملف كل مريض وزياراته</li>
          </ul>
        </div>
        <div style={{ position: 'relative', fontSize: 12.5, color: 'rgba(255,255,255,.45)' }}>
          {CLINIC.name} — {CLINIC.addressShort}
        </div>
      </div>

      <div className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <h1>تسجيل الدخول</h1>
          <p>ادخل ببيانات المسؤول للوصول للوحة التحكم.</p>
          {error && <div className="form-error">{error}</div>}
          <div className="field">
            <label htmlFor="email">الإيميل</label>
            <input
              id="email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@clinic.com"
              autoComplete="username"
            />
          </div>
          <div className="field">
            <label htmlFor="password">الباسورد</label>
            <input
              id="password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <button className="btn btn--primary btn--block" style={{ marginTop: 6 }} disabled={busy}>
            {busy ? 'بيدخل…' : 'دخول'}
          </button>

          {mode === 'demo' && (
            <div className="login-hint">
              وضع العرض التجريبي — البيانات محفوظة في المتصفح.<br />
              الإيميل: <code>{DEMO_ADMIN.email}</code> · الباسورد: <code>{DEMO_ADMIN.password}</code>
            </div>
          )}

          <div className="login-back">
            <Link to="/">← رجوع للموقع</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
