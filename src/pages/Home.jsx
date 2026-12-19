import { Link } from 'react-router-dom'
import { store } from '../lib/store/index.js'
import { useAsync } from '../lib/useAsync.js'
import { TESTIMONIALS } from '../lib/seed.js'
import { useClinic } from '../lib/clinic.js'
import { money, whatsappLink } from '../lib/helpers.js'
import { SectionHead, LinkArrow } from '../components/Layout.jsx'
import {
  IconClock, IconCheck, IconWhatsapp, IconCalendar, IconPin, IconShield,
  IconStar, IconSpark, IconUsers, SERVICE_ICONS,
} from '../components/icons.jsx'

function HeroArt() {
  return (
    <div className="hero-art">
      <div className="hero-art__panel">
        <div className="hero-art__grid" />
        <svg className="hero-art__svg" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="arc" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#E2A75B" stopOpacity="0.1" />
              <stop offset="55%" stopColor="#E2A75B" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F3E7D3" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <path d="M40 330C120 300 150 210 200 150S310 60 360 70" fill="none" stroke="url(#arc)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 330C120 300 150 210 200 150S310 60 360 70" fill="none" stroke="#F3E7D3" strokeOpacity="0.25" strokeWidth="10" strokeLinecap="round" />
          <path d="M60 360C140 330 175 250 225 195" fill="none" stroke="#F3E7D3" strokeOpacity="0.18" strokeWidth="1.4" strokeDasharray="5 7" />
          <circle cx="40" cy="330" r="5" fill="#E2A75B" />
          <circle cx="200" cy="150" r="7" fill="#F3E7D3" />
          <circle cx="360" cy="70" r="4" fill="#E2A75B" />
          <circle cx="200" cy="150" r="16" fill="none" stroke="#F3E7D3" strokeOpacity="0.35" />
          <circle cx="200" cy="150" r="28" fill="none" stroke="#F3E7D3" strokeOpacity="0.14" />
        </svg>
        <div className="hero-art__label">خطة علاج · 8 جلسات · أسبوع 3</div>
        <div className="hero-art__quote">
          «هدفنا مش يخف الوجع بس — إنك ترجع تعمل حاجتك لوحدك.»
          <small>د. يوسف الشريف — مدير المركز</small>
        </div>
      </div>

      <div className="hero-float hero-float--a">
        <span className="hero-float__icon">
          <IconCalendar width="19" height="19" />
        </span>
        <div>
          <strong>أقرب موعد: النهارده 4:30 م</strong>
          <span>مثال من بيانات العرض — مش موعد حقيقي</span>
        </div>
      </div>

      <div className="hero-float hero-float--b">
        <span className="hero-float__icon" style={{ background: '#fdf3d8', color: '#b8862a' }}>
          <IconStar width="18" height="18" />
        </span>
        <div>
          <strong>4.9/5 <em className="demo-tag">مثال</em></strong>
          <span>186 تقييم تجريبي</span>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const CLINIC = useClinic()
  const { data: services } = useAsync(() => store.listServices())
  const { data: team } = useAsync(() => store.listTeam())

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="demo-badge">نسخة عرض (Demo) — البيانات والأرقام هنا تجريبية</span>
            <span className="eyebrow">علاج طبيعي وتأهيل — {CLINIC.addressShort}</span>
            <h1>
              ترجع لحركتك، <em>خطوة بخطوة</em>
            </h1>
            <p className="hero-lead">
              مركز مدى متخصص في علاج آلام الظهر والمفاصل، وتأهيل ما بعد العمليات والإصابات الرياضية.
              أول زيارة فيها تقييم كامل، وتخرج بخطة مكتوبة تعرف منها إنت فين ورايح فين.
            </p>
            <div className="hero-ctas">
              <Link to="/booking" className="btn btn--primary btn--lg">
                <IconCalendar width="19" height="19" /> احجز موعدك
              </Link>
              <a
                className="btn btn--ghost btn--lg"
                href={whatsappLink(CLINIC.whatsapp, 'مساء الخير، عايز أعرف تفاصيل الجلسات والأسعار')}
              >
                <IconWhatsapp width="19" height="19" /> كلّمنا على واتساب
              </a>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <strong>+4,200 <em className="demo-tag">مثال</em></strong>
                <span>جلسة علاج</span>
              </div>
              <div className="hero-stat">
                <strong>5 <em className="demo-tag">مثال</em></strong>
                <span>أخصائيين متخصصين</span>
              </div>
              <div className="hero-stat">
                <strong>4.9/5 <em className="demo-tag">مثال</em></strong>
                <span>من تقييمات المرضى</span>
              </div>
              <div className="hero-stat">
                <strong>6 أيام</strong>
                <span>في الأسبوع</span>
              </div>
            </div>
            <p className="hero-stats__note">
              أرقام الجلسات والتقييمات وعدد الأخصائيين فوق تجريبية للعرض — مش إحصائيات حقيقية للمركز.
            </p>
          </div>
          <HeroArt />
        </div>
      </section>

      <div className="trust-strip">
        <div className="container trust-strip__inner">
          <div className="trust-item"><IconShield width="18" height="18" /> أخصائيين مرخّصين ومسجّلين</div>
          <div className="trust-item"><IconCheck width="18" height="18" /> خطة علاج مكتوبة من أول زيارة</div>
          <div className="trust-item"><IconClock width="18" height="18" /> حجز أونلاين على مدار اليوم</div>
          <div className="trust-item"><IconUsers width="18" height="18" /> غرف خاصة للنساء والأطفال</div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <SectionHead
            eyebrow="الخدمات"
            title="بنعالج إيه في مدى؟"
            text="كل خدمة ليها أخصائي متخصص وخطة علاج مختلفة — مش بروتوكول واحد للكل."
            action={<LinkArrow to="/services">كل الخدمات</LinkArrow>}
          />
          <div className="services-grid">
            {(services || []).slice(0, 8).map((s) => {
              const Icon = SERVICE_ICONS[s.icon] || IconSpark
              return (
                <Link to={`/services/${s.slug}`} key={s.id} className="service-card">
                  <span className="service-card__icon">
                    <Icon width="23" height="23" />
                  </span>
                  <h3>{s.name}</h3>
                  <p>{s.short}</p>
                  <div className="service-card__meta">
                    <span>{s.duration} دقيقة</span>
                    <span className="service-card__price">من {money(s.price)}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="container">
          <SectionHead
            eyebrow="طريقة العمل"
            title="الجلسة بتمشي إزاي؟"
            text="أربع خطوات واضحة، من أول مكالمة لحد ما ترجع لنشاطك الطبيعي."
          />
          <div className="steps">
            {[
              { t: 'تقييم شامل', d: 'بنسمع منك، بنفحص الحركة والعضلات، وبنحدد سبب الوجع مش مكانه بس.' },
              { t: 'خطة مكتوبة', d: 'بتاخد خطة فيها عدد الجلسات والهدف من كل أسبوع، وتعرف تخلص امتى.' },
              { t: 'جلسات العلاج', d: 'تمارين وعلاج يدوي وأجهزة حسب حالتك — الجلسة من 45 لـ 60 دقيقة.' },
              { t: 'متابعة بعد التحسن', d: 'تمارين منزلية بسيطة ومتابعة على واتساب عشان التحسن ميرجعش.' },
            ].map((s, i) => (
              <div className="step" key={s.t}>
                <div className="step__num">{i + 1}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container why-grid">
          <div>
            <SectionHead
              eyebrow="ليه مدى"
              title="الحاجات اللي بتفرق فعلاً"
              text="مش أجهزة لامعة ولا وعود — حاجات بسيطة بتخلي العلاج يمشي صح."
            />
            <div className="why-list">
              {[
                { t: 'خطة لكل مريض على حدة', d: 'مفيش بروتوكول جاهز بيتطبق على الكل. الخطة بتتكتب بعد التقييم وبهدف واضح.' },
                { t: 'أخصائي مش مساعد', d: 'كل جلسة بيشتغل عليها أخصائي مرخّص، مش متدرب بيطبق تعليمات.' },
                { t: 'أسعار واضحة من الأول', d: 'بتعرف تكلفة الخطة كاملة قبل ما تبدأ — مفيش مفاجآت في نص الطريق.' },
                { t: 'متابعة على واتساب', d: 'بتتمرن في البيت، ولو حصل وجع بتصورلنا وبنعدّل التمرين.' },
              ].map((w, i) => (
                <div className="why-item" key={w.t}>
                  <span className="why-item__icon">
                    {[IconCheck, IconShield, IconSpark, IconWhatsapp].map((I, idx) =>
                      idx === i ? <I key={idx} width="20" height="20" /> : null
                    )}
                  </span>
                  <div>
                    <h3>{w.t}</h3>
                    <p>{w.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="why-panel">
            <h3>أسعار الجلسات</h3>
            <div className="why-panel__row">
              <strong>كشف وتقييم أول</strong>
              <span>{money(200)}</span>
            </div>
            <div className="why-panel__row">
              <strong>جلسة علاج طبيعي</strong>
              <span>{money(180)}</span>
            </div>
            <div className="why-panel__row">
              <strong>جلسة تأهيل رياضي</strong>
              <span>{money(250)}</span>
            </div>
            <div className="why-panel__row">
              <strong>جلسة أطفال</strong>
              <span>{money(220)}</span>
            </div>
            <div className="why-panel__row">
              <strong>باقة 10 جلسات</strong>
              <span>{money(1500)}</span>
            </div>
            <div className="why-panel__note">
              الباقة بتتخصم 15% عن سعر الجلسات المنفصلة، وبتنفع لأي خدمة في المركز، وصلاحيتها 3 شهور.
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="container">
          <SectionHead
            eyebrow="الفريق"
            title="الناس اللي هتشتغل معاك"
            text="خمس أخصائيين، كل واحد متخصص في مجال مختلف — عشان حالتك تروح لمين فاهمها."
            action={<LinkArrow to="/team">تعرّف على الفريق</LinkArrow>}
          />
          <div className="team-grid">
            {(team || []).slice(0, 3).map((t) => (
              <div className="team-card" key={t.id}>
                <div className="team-card__head">
                  <span className={`avatar avatar--${t.color}`}>{t.initials}</span>
                  <div>
                    <h3>{t.name}</h3>
                    <span className="team-card__role">{t.role}</span>
                  </div>
                </div>
                <p>{t.bio}</p>
                <div className="tags">
                  {t.tags.map((tag) => (
                    <span className="tag" key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="آراء المرضى — نماذج" title="أمثلة على آراء المرضى" text="النصوص والأسماء دي مكتوبة كمثال للعرض — مش آراء مرضى حقيقيين ولا نتائج فعلية." />
          <div className="quotes">
            {TESTIMONIALS.map((q) => (
              <div className="quote" key={q.name}>
                <span className="demo-chip">نموذج للعرض — رأي مكتوب كمثال</span>
                <div className="stars">
                  {[0, 1, 2, 3, 4].map((i) => <IconStar key={i} />)}
                </div>
                <p>«{q.text}»</p>
                <div className="quote__who">
                  <span className="avatar avatar--teal" style={{ width: 40, height: 40, borderRadius: 12, fontSize: 14 }}>
                    {q.name.slice(0, 1)}
                  </span>
                  <div>
                    <strong>{q.name}</strong>
                    <span>{q.detail}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container visit-grid">
          <div className="visit-card">
            <h3>مواعيد العمل</h3>
            {CLINIC.hours.map((h) => (
              <div className="hours-row" key={h.day}>
                <span>{h.day}</span>
                <span className="hours-row__time">{h.time}</span>
              </div>
            ))}
            <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/booking" className="btn btn--primary btn--sm">احجز في ميعاد يناسبك</Link>
            </div>
          </div>
          <div className="visit-card">
            <h3>مكان المركز</h3>
            <div className="visit-line">
              <IconPin width="19" height="19" /> {CLINIC.address}
            </div>
            <div className="visit-line">
              <IconClock width="19" height="19" /> الدور الأول، فوق الصيدلية — فيه أسانسير
            </div>
            <a className="map-card" href={CLINIC.mapUrl} target="_blank" rel="noreferrer">
              <svg className="map-card__lines" viewBox="0 0 400 200" aria-hidden="true">
                <path d="M-20 140 L120 120 L200 60 L420 80" stroke="#b9c9c2" strokeWidth="8" fill="none" />
                <path d="M60 220 L90 110 L140 0" stroke="#cfd9d3" strokeWidth="6" fill="none" />
                <path d="M240 220 L250 90 L280 0" stroke="#cfd9d3" strokeWidth="5" fill="none" />
                <circle cx="200" cy="60" r="26" fill="#0f5f55" opacity="0.12" />
              </svg>
              <span className="map-card__pin">
                <IconPin width="16" height="16" /> افتح الموقع على الخريطة
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>مش محتاج تستحمل الوجع</h2>
              <p>احجز تقييم أول، واعرف سبب المشكلة وخطة علاجها في نفس اليوم.</p>
            </div>
            <div className="cta-band__actions">
              <Link to="/booking" className="btn btn--light btn--lg">احجز موعد</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
