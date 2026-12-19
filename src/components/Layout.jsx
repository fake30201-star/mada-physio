import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useClinic } from '../lib/clinic.js'
import { whatsappLink } from '../lib/helpers.js'
import {
  IconMenu, IconClose, IconPhone, IconWhatsapp, IconPin, IconClock, IconArrow, IconCalendar, IconShield,
} from './icons.jsx'

export function Logo({ light = false }) {
  const CLINIC = useClinic()
  return (
    <Link to="/" className="brand" aria-label={CLINIC.name}>
      <span className="brand-mark">
        <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
          <path d="M6 24c3-1 5-4 6-8s4-6 7-5" fill="none" stroke="#F3E7D3" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="22" cy="10" r="2.6" fill="#E2A75B" />
        </svg>
      </span>
      <span className="brand-text">
        <span className="brand-name" style={light ? { color: '#fff' } : undefined}>
          مركز مدى
        </span>
        <span className="brand-sub">للعلاج الطبيعي والتأهيل</span>
      </span>
    </Link>
  )
}

const LINKS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/services', label: 'الخدمات' },
  { to: '/team', label: 'الفريق' },
  { to: '/booking', label: 'حجز موعد' },
  { to: '/contact', label: 'تواصل معنا' },
]

export function SiteHeader() {
  const CLINIC = useClinic()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
        <div className="container header-inner">
          <Logo />
          <nav className="nav" aria-label="التنقل الرئيسي">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <a className="header-phone" href={`tel:${CLINIC.phone}`}>
              <IconPhone width="18" height="18" />
              <span className="num-ltr">{CLINIC.phoneDisplay}</span>
            </a>
            <Link to="/booking" className="btn btn--primary btn--sm">
              احجز موعد
            </Link>
            <button className="menu-toggle" onClick={() => setOpen(true)} aria-label="فتح القائمة">
              <IconMenu width="20" height="20" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="mobile-menu">
          <div className="mobile-menu__top">
            <Logo />
            <button className="menu-toggle" onClick={() => setOpen(false)} aria-label="قفل القائمة">
              <IconClose width="20" height="20" />
            </button>
          </div>
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="menu-link">
              {l.label}
            </Link>
          ))}
          <Link to="/booking" className="btn btn--primary btn--lg">
            احجز موعدك
          </Link>
          <a className="btn btn--ghost btn--lg" href={`tel:${CLINIC.phone}`}>
            <IconPhone width="18" height="18" /> <span className="num-ltr">{CLINIC.phoneDisplay}</span>
          </a>
        </div>
      )}
    </>
  )
}

export function MobileBar() {
  const CLINIC = useClinic()
  return (
    <div className="mobile-bar">
      <Link to="/booking" className="btn btn--primary">
        <IconCalendar width="18" height="18" /> احجز موعد
      </Link>
      <a
        className="btn btn--wa btn--call"
        href={whatsappLink(CLINIC.whatsapp, 'مساء الخير، عايز أحجز موعد في مركز مدى')}
        aria-label="واتساب"
      >
        <IconWhatsapp width="20" height="20" />
      </a>
    </div>
  )
}

export function SiteFooter() {
  const CLINIC = useClinic()
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col footer-about">
            <Logo light />
            <p>
              مركز متخصص في العلاج الطبيعي والتأهيل، بنشتغل على آلام الحركة والإصابات وتأهيل ما بعد العمليات
              بخطة واضحة لكل مريض.
            </p>
          </div>
          <div className="footer-col">
            <h4>الموقع</h4>
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="footer-col">
            <h4>الخدمات</h4>
            <Link to="/services/back-neck">آلام الظهر والرقبة</Link>
            <Link to="/services/post-surgery">تأهيل بعد العمليات</Link>
            <Link to="/services/sports-injuries">إصابات الملاعب</Link>
            <Link to="/services/pediatric">علاج طبيعي للأطفال</Link>
          </div>
          <div className="footer-col">
            <h4>تواصل</h4>
            <a href={`tel:${CLINIC.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <IconPhone width="16" height="16" /> <span className="num-ltr">{CLINIC.phoneDisplay}</span>
            </a>
            <a
              href={whatsappLink(CLINIC.whatsapp)}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <IconWhatsapp width="16" height="16" /> واتساب
            </a>
            <span style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 14.5 }}>
              <IconPin width="16" height="16" style={{ marginTop: 4, flex: 'none' }} /> {CLINIC.address}
            </span>
            <span style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 14.5 }}>
              <IconClock width="16" height="16" style={{ marginTop: 4, flex: 'none' }} /> السبت–الخميس من 10 ص لـ 9 م
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {CLINIC.name}. كل الحقوق محفوظة.</span>
          <Link to="/admin/login" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,.5)' }}>
            <IconShield width="15" height="15" /> دخول المسؤولين
          </Link>
        </div>
        <p className="footer-note" style={{ marginTop: 14 }}>
          الموقع ده نموذج عرض (Demo) لمركز علاج طبيعي مُتخيَّل — الأسماء والأرقام والتقييمات المعروضة غير حقيقية.
        </p>
      </div>
    </footer>
  )
}

export function PublicLayout() {
  return (
    <>
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
      <MobileBar />
    </>
  )
}

export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [pathname])
  return null
}

export function SectionHead({ eyebrow, title, text, action }) {
  return (
    <div className={`section-head ${action ? 'section-head--row' : ''}`}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action}
    </div>
  )
}

export function LinkArrow({ to, children }) {
  return (
    <Link to={to} className="link-arrow">
      {children}
      <IconArrow width="17" height="17" />
    </Link>
  )
}
