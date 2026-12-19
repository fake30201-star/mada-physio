import { Link, useParams } from 'react-router-dom'
import { store } from '../lib/store/index.js'
import { useAsync } from '../lib/useAsync.js'
import { money, whatsappLink } from '../lib/helpers.js'
import { CLINIC } from '../lib/seed.js'
import { IconCheck, IconClock, IconCalendar, IconWhatsapp, IconArrow, SERVICE_ICONS, IconSpark } from '../components/icons.jsx'

export default function ServiceDetail() {
  const { slug } = useParams()
  const { data: service, loading } = useAsync(() => store.getService(slug), [slug])
  const { data: team } = useAsync(() => store.listTeam())
  const { data: all } = useAsync(() => store.listServices())

  if (loading) {
    return (
      <section className="section">
        <div className="container" style={{ color: 'var(--muted)' }}>بنجهّز التفاصيل…</div>
      </section>
    )
  }

  if (!service) {
    return (
      <section className="section">
        <div className="container">
          <h1 style={{ marginBottom: 12 }}>الخدمة مش موجودة</h1>
          <Link to="/services" className="link-arrow">
            كل الخدمات <IconArrow width="17" height="17" />
          </Link>
        </div>
      </section>
    )
  }

  const Icon = SERVICE_ICONS[service.icon] || IconSpark
  const doctors = (team || []).filter((t) => (t.services || []).includes(service.slug))
  const others = (all || []).filter((s) => s.id !== service.id).slice(0, 3)

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">الرئيسية</Link> <span>/</span> <Link to="/services">الخدمات</Link> <span>/</span>
            <span>{service.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
            <span className="service-card__icon">
              <Icon width="24" height="24" />
            </span>
            <h1 style={{ marginBottom: 0 }}>{service.name}</h1>
          </div>
          <p>{service.short}</p>
        </div>
      </section>

      <section className="section">
        <div className="container detail-grid">
          <div className="detail-body">
            <h2>الخدمة دي بتعمل إيه؟</h2>
            <p>{service.long}</p>

            <h2>بتنفع لحالات زي إيه؟</h2>
            <ul className="detail-list">
              {service.conditions.map((c) => (
                <li key={c}>
                  <IconCheck width="18" height="18" /> {c}
                </li>
              ))}
            </ul>

            <h2>الجلسة بتتم إزاي؟</h2>
            <ul className="detail-list">
              <li><IconCheck width="18" height="18" /> تقييم حركة وقوة عضلات، ومراجعة أي أشعة أو تقارير معاك.</li>
              <li><IconCheck width="18" height="18" /> جلسة علاج: تمارين موجّهة + علاج يدوي أو أجهزة حسب الحالة.</li>
              <li><IconCheck width="18" height="18" /> تمارين منزلية مكتوبة، وشرح فيديو لو محتاج.</li>
              <li><IconCheck width="18" height="18" /> مراجعة كل 3 جلسات، وتعديل الخطة لو التقدم مش زي المتوقع.</li>
            </ul>

            <h2>محتاج كام جلسة؟</h2>
            <p>
              المتوقع لمعظم الحالات {service.sessions}، لكن الرقم النهائي بيتحدد بعد التقييم الأول.
              لو حالتك بتحتاج تدخل جراحي أو متابعة مع دكتور، بنقولك على طول وبنساعدك في التنسيق.
            </p>

            {doctors.length > 0 && (
              <>
                <h2>الأخصائيين اللي بيشتغلوا على الخدمة</h2>
                <div className="tags" style={{ gap: 8 }}>
                  {doctors.map((d) => (
                    <Link to="/team" key={d.id} className="tag" style={{ fontSize: 13.5, padding: '6px 12px' }}>
                      {d.name}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="detail-aside">
            <h3>تفاصيل الحجز</h3>
            <div className="detail-meta">
              <div className="detail-meta__row">
                <span><IconClock width="17" height="17" /> مدة الجلسة</span>
                <strong>{service.duration} دقيقة</strong>
              </div>
              <div className="detail-meta__row">
                <span><IconCalendar width="17" height="17" /> عدد الجلسات</span>
                <strong>{service.sessions}</strong>
              </div>
              <div className="detail-meta__row">
                <span>سعر الجلسة</span>
                <strong style={{ color: 'var(--brand)' }}>من {money(service.price)}</strong>
              </div>
            </div>
            <Link to={`/booking?service=${service.slug}`} className="btn btn--primary btn--block">
              احجز جلسة {service.name.split(' ').slice(0, 2).join(' ')}
            </Link>
            <a
              className="btn btn--wa btn--block"
              style={{ marginTop: 10 }}
              href={whatsappLink(CLINIC.whatsapp, `عايز أسأل عن ${service.name}`)}
            >
              <IconWhatsapp width="18" height="18" /> اسأل قبل ما تحجز
            </a>
            <p className="detail-aside__note">
              الحجز بيتم تأكيده من المركز على واتساب في خلال ساعة.
            </p>
          </aside>
        </div>
      </section>

      <section className="section section--tight section--paper2">
        <div className="container">
          <h2 style={{ fontSize: 24, marginBottom: 20 }}>خدمات تانية ممكن تحتاجها</h2>
          <div className="services-grid services-grid--page">
            {others.map((s) => {
              const I = SERVICE_ICONS[s.icon] || IconSpark
              return (
                <Link to={`/services/${s.slug}`} key={s.id} className="service-card">
                  <span className="service-card__icon"><I width="22" height="22" /></span>
                  <h3>{s.name}</h3>
                  <p>{s.short}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
