import { Link } from 'react-router-dom'
import { store } from '../lib/store/index.js'
import { useAsync } from '../lib/useAsync.js'
import { money } from '../lib/helpers.js'
import { SERVICE_ICONS, IconArrow, IconSpark } from '../components/icons.jsx'

export default function Services() {
  const { data: services } = useAsync(() => store.listServices())

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">الرئيسية</Link> <span>/</span> <span>الخدمات</span>
          </div>
          <h1>خدمات العلاج الطبيعي والتأهيل</h1>
          <p>
            بنشتغل على 8 تخصصات مختلفة، وكل خدمة ليها أخصائي وخطة علاج منفصلة. اختار اللي يناسب حالتك،
            أو احجز تقييم أول لو مش متأكد من إيه بالظبط عندك.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="services-grid services-grid--page">
            {(services || []).map((s) => {
              const Icon = SERVICE_ICONS[s.icon] || IconSpark
              return (
                <div className="service-card service-card--full" key={s.id}>
                  <span className="service-card__icon">
                    <Icon width="23" height="23" />
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.short}</p>
                  <ul className="service-card__list">
                    {s.conditions.slice(0, 3).map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <div className="service-card__meta">
                    <span>{s.sessions}</span>
                    <span className="service-card__price">من {money(s.price)}</span>
                  </div>
                  <Link to={`/services/${s.slug}`} className="link-arrow" style={{ marginTop: 4 }}>
                    تفاصيل الخدمة <IconArrow width="17" height="17" />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>مش عارف حالتك محتاجة إيه؟</h2>
              <p>احجز تقييم أول، والأخصائي بيحدد لك الخدمة المناسبة في نفس الزيارة.</p>
            </div>
            <div className="cta-band__actions">
              <Link to="/booking" className="btn btn--light btn--lg">احجز تقييم</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
