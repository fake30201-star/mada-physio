import { Link } from 'react-router-dom'
import { store } from '../lib/store/index.js'
import { useAsync } from '../lib/useAsync.js'
import { useClinic } from '../lib/clinic.js'
import { whatsappLink } from '../lib/helpers.js'
import { IconCalendar, IconWhatsapp, IconStar } from '../components/icons.jsx'

export default function Team() {
  const CLINIC = useClinic()
  const { data: team } = useAsync(() => store.listTeam())
  const { data: services } = useAsync(() => store.listServices())

  const serviceName = (slug) => (services || []).find((s) => s.slug === slug)?.name || slug

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">الرئيسية</Link> <span>/</span> <span>الفريق</span>
          </div>
          <h1>الفريق الطبي</h1>
          <p>
            {(team || []).length ? `${(team || []).length} أخصائيين` : 'أخصائيين'}، كل واحد متخصص في مجال. اختار الأخصائي المناسب لحالتك، أو احجز تقييم أول
            والأخصائي المتخصص هيتابع معاك من أول جلسة. الأسماء وسنوات الخبرة هنا متخيَّلة للعرض — مش فريق حقيقي.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="team-grid team-grid--page">
            {(team || []).map((t) => (
              <div className="team-card team-card--wide" key={t.id}>
                <div className="team-card__head">
                  <span className={`avatar avatar--${t.color}`} style={{ width: 62, height: 62, fontSize: 21 }}>
                    {t.initials}
                  </span>
                  <div>
                    <h3>{t.name}</h3>
                    <span className="team-card__role">{t.role}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
                      <IconStar style={{ color: '#e0a13a' }} />
                      <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                        {t.years} سنة خبرة <em className="demo-tag">مثال</em>
                      </span>
                    </div>
                  </div>
                </div>
                <p>{t.bio}</p>
                <div className="tags">
                  {t.tags.map((tag) => (
                    <span className="tag" key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="team-card__foot" style={{ gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                    بيشتغل على: {(t.services || []).map(serviceName).slice(0, 2).join('، ')}
                  </span>
                  <Link to={`/booking?doctor=${t.id}`} className="btn btn--ghost btn--sm">
                    <IconCalendar width="16" height="16" /> احجز معاه
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>مش عارف تختار مين؟</h2>
              <p>ابعتلنا حالتك على واتساب، ونساعدك تختار الأخصائي المناسب قبل الحجز.</p>
            </div>
            <div className="cta-band__actions">
              <a
                className="btn btn--light btn--lg"
                href={whatsappLink(CLINIC.whatsapp, 'مساء الخير، عايز أعرف الأخصائي المناسب لحالتي')}
              >
                <IconWhatsapp width="18" height="18" /> اسأل على واتساب
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
