import { Link } from 'react-router-dom'
import { useClinic } from '../lib/clinic.js'
import { whatsappLink } from '../lib/helpers.js'
import { IconPhone, IconWhatsapp, IconPin, IconClock, IconCalendar } from '../components/icons.jsx'

export default function Contact() {
  const CLINIC = useClinic()
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">الرئيسية</Link> <span>/</span> <span>تواصل معنا</span>
          </div>
          <h1>تواصل معنا</h1>
          <p>أسرع طريقة للحجز هي الفورم أونلاين، ولو عندك سؤال قبل الحجز كلّمنا على واتساب.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div className="contact-card">
            <h3>بيانات المركز</h3>
            <div className="contact-lines">
              <a className="contact-line" href={`tel:${CLINIC.phone}`}>
                <span className="contact-line__icon"><IconPhone width="19" height="19" /></span>
                <div>
                  <small>تليفون</small>
                  <strong className="num-ltr">{CLINIC.phoneDisplay}</strong>
                </div>
              </a>
              <a className="contact-line" href={whatsappLink(CLINIC.whatsapp, 'مساء الخير، عايز أستفسر عن موعد')}>
                <span className="contact-line__icon"><IconWhatsapp width="19" height="19" /></span>
                <div>
                  <small>واتساب</small>
                  <strong>ابعت رسالة</strong>
                </div>
              </a>
              <a className="contact-line" href={CLINIC.mapUrl} target="_blank" rel="noreferrer">
                <span className="contact-line__icon"><IconPin width="19" height="19" /></span>
                <div>
                  <small>العنوان</small>
                  <strong>{CLINIC.address}</strong>
                </div>
              </a>
              <div className="contact-line">
                <span className="contact-line__icon"><IconClock width="19" height="19" /></span>
                <div>
                  <small>مواعيد العمل</small>
                  <strong>السبت–الخميس: من 10 ص لـ 9 م · الجمعة: من 2 م لـ 8 م</strong>
                </div>
              </div>
            </div>
            <Link to="/booking" className="btn btn--primary btn--block" style={{ marginTop: 18 }}>
              <IconCalendar width="18" height="18" /> احجز موعد أونلاين
            </Link>
          </div>

          <div className="contact-card">
            <h3>أسئلة بتتكرر</h3>
            <div className="faq">
              <details open>
                <summary>محتاج روشتة أو تحويل عشان أحجز؟</summary>
                <p>لأ، تقدر تحجز تقييم أول من غير تحويل. لو معاك أشعة أو تقارير قديمة هاتها معاك، بتساعدنا نفهم الحالة أسرع.</p>
              </details>
              <details>
                <summary>الجلسة بتاخد وقت قد إيه؟</summary>
                <p>الجلسة العادية 45 دقيقة، وجلسات التأهيل بعد العمليات وإصابات الملاعب 60 دقيقة. أول زيارة بتبقى أطول شوية عشان التقييم.</p>
              </details>
              <details>
                <summary>بتقبلوا تأمين طبي؟</summary>
                <p>بنشتغل كاش في الوقت الحالي، وبناخد أسعار الباقة بخصم 15%. لو شركة التأمين عندك بتقبل استرداد، بنطلعلك فاتورة مفصّلة.</p>
              </details>
              <details>
                <summary>ينفع أحجز لحد تاني (والدتي مثلاً)؟</summary>
                <p>أيوه، اكتب اسم الشخص في ملاحظات الحجز ورقمه لو مختلف. بنكلم الشخص نفسه قبل الموعد للتأكيد.</p>
              </details>
              <details>
                <summary>لو محتاج ألغي أو أجّل؟</summary>
                <p>كلّمنا على واتساب قبل الموعد بـ 6 ساعات على الأقل، ونعيد جدولته على طول من غير أي رسوم.</p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="visit-card">
            <h3>إزاي توصلنا</h3>
            <div className="visit-line"><IconPin width="19" height="19" /> {CLINIC.address}</div>
            <div className="visit-line"><IconClock width="19" height="19" /> الدور الأول فوق الصيدلية — فيه أسانسير ومدخل مخصص لكراسي المتحركين</div>
            <div className="visit-line"><IconPhone width="19" height="19" /> فيه مواقف متاحة في الشارع الجانبي بعد 5 م</div>
            <a className="map-card" href={CLINIC.mapUrl} target="_blank" rel="noreferrer">
              <svg className="map-card__lines" viewBox="0 0 400 200" aria-hidden="true">
                <path d="M-20 140 L120 120 L200 60 L420 80" stroke="#b9c9c2" strokeWidth="8" fill="none" />
                <path d="M60 220 L90 110 L140 0" stroke="#cfd9d3" strokeWidth="6" fill="none" />
                <path d="M240 220 L250 90 L280 0" stroke="#cfd9d3" strokeWidth="5" fill="none" />
                <circle cx="200" cy="60" r="26" fill="#0f5f55" opacity="0.12" />
              </svg>
              <span className="map-card__pin"><IconPin width="16" height="16" /> افتح الموقع على الخريطة</span>
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
