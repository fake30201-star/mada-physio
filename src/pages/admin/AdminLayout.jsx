import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { store, mode } from '../../lib/store/index.js'
import { Logo } from '../../components/Layout.jsx'
import { formatDate, isoDate } from '../../lib/helpers.js'
import {
  IconGrid, IconCalendar, IconList, IconUsers, IconSettings, IconLogout, IconMenu, IconArrow, IconShield,
} from '../../components/icons.jsx'
import { IconStethoscope, IconPalm } from '../../components/icons-extra.jsx'

const NAV = [
  { to: '/admin', label: 'لوحة التحكم', icon: IconGrid, end: true },
  { to: '/admin/appointments', label: 'المواعيد', icon: IconCalendar },
  { to: '/admin/services', label: 'الخدمات', icon: IconList },
  { to: '/admin/doctors', label: 'الأخصائيين', icon: IconStethoscope },
  { to: '/admin/holidays', label: 'الإجازات وأيام القفل', icon: IconPalm },
  { to: '/admin/patients', label: 'المرضى', icon: IconUsers },
  { to: '/admin/settings', label: 'الإعدادات', icon: IconSettings },
]

const TITLES = {
  '/admin': 'لوحة التحكم',
  '/admin/appointments': 'المواعيد',
  '/admin/services': 'الخدمات',
  '/admin/doctors': 'الأخصائيين',
  '/admin/holidays': 'الإجازات وأيام القفل',
  '/admin/patients': 'المرضى',
  '/admin/settings': 'إعدادات المركز',
}

export default function AdminLayout() {
  const [session, setSession] = useState(undefined)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    store
      .getSession()
      .then((s) => {
        if (!s) navigate('/admin/login', { replace: true })
        else setSession(s)
      })
      .catch(() => navigate('/admin/login', { replace: true }))
  }, [navigate])

  useEffect(() => setOpen(false), [location.pathname])

  if (session === undefined) {
    return <div className="admin-body" style={{ display: 'grid', placeItems: 'center', height: '100vh', color: 'var(--muted)' }}>بنجهّز اللوحة…</div>
  }
  if (!session) return null

  return (
    <div className="admin-body">
      <div className="admin-shell">
        {open && <div className="admin-side__scrim" onClick={() => setOpen(false)} />}
        <aside className={`admin-side ${open ? 'admin-side--open' : ''}`}>
          <div className="admin-side__brand">
            <Logo light />
          </div>
          <nav className="admin-nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}>
                <n.icon width="18" height="18" /> {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="admin-side__foot">
            <Link to="/" className="admin-side__back">
              <IconArrow width="15" height="15" /> رجوع للموقع
            </Link>
            <div className="admin-side__user">
              <span className="admin-avatar">{session.name?.slice(0, 2)}</span>
              <div>
                <strong>{session.name}</strong>
                <span>{mode === 'demo' ? 'وضع العرض التجريبي' : 'Supabase'}</span>
              </div>
            </div>
            <button
              className="admin-side__back"
              style={{ background: 'none', border: 0, width: '100%', textAlign: 'start' }}
              onClick={async () => {
                await store.signOut()
                navigate('/admin/login', { replace: true })
              }}
            >
              <IconLogout width="15" height="15" /> تسجيل الخروج
            </button>
          </div>
        </aside>

        <div className="admin-main">
          <div className="admin-top">
            <button className="icon-btn admin-menu-btn" onClick={() => setOpen(true)} aria-label="القائمة">
              <IconMenu width="18" height="18" />
            </button>
            <div>
              <h1>{TITLES[location.pathname] || 'لوحة التحكم'}</h1>
              <div className="admin-top__date">{formatDate(isoDate(), { withYear: true })}</div>
            </div>
            <div className="admin-top__actions">
              {mode === 'demo' && (
                <span className="pill pill--warn" title="البيانات محفوظة في المتصفح بس">
                  <IconShield width="14" height="14" /> demo
                </span>
              )}
              <Link to="/booking" className="btn btn--ghost btn--sm">حجز تجريبي</Link>
            </div>
          </div>
          <div className="admin-content">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
