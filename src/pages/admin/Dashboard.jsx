import { Link } from 'react-router-dom'
import { store } from '../../lib/store/index.js'
import { useAsync } from '../../lib/useAsync.js'
import { isoDate, relativeDay, timeLabel, money } from '../../lib/helpers.js'
import ApptRow from '../../components/ApptRow.jsx'
import { Empty } from '../../components/admin-ui.jsx'
import { IconCalendar, IconClock, IconUsers, IconChart, IconArrow } from '../../components/icons.jsx'

export default function Dashboard() {
  const today = isoDate()
  const stats = useAsync(() => store.getStats())
  const todayList = useAsync(() => store.listAppointments({ date: today }))
  const pending = useAsync(() => store.listAppointments({ status: 'pending', from: today }))

  async function setStatus(appt, status) {
    await store.setAppointmentStatus(appt.id, status)
    stats.reload()
    todayList.reload()
    pending.reload()
  }

  const s = stats.data

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card stat-card--brand">
          <div className="stat-card__label"><IconCalendar width="16" height="16" /> مواعيد النهارده</div>
          <div className="stat-card__value">{s ? s.todayCount : '—'}</div>
          <div className="stat-card__hint">{s ? `${s.todayConfirmed} منهم مؤكد` : ' '}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label"><IconClock width="16" height="16" /> في انتظار التأكيد</div>
          <div className="stat-card__value">{s ? s.pendingCount : '—'}</div>
          <div className="stat-card__hint">محتاجين مكالمة أو رسالة</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label"><IconUsers width="16" height="16" /> مرضى جداد الشهر ده</div>
          <div className="stat-card__value">{s ? s.newPatients : '—'}</div>
          <div className="stat-card__hint">{s ? `إجمالي ${s.totalPatients} مريض في الملف` : ' '}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label"><IconChart width="16" height="16" /> إيراد متوقع (أسبوع)</div>
          <div className="stat-card__value" style={{ fontSize: 22 }}>{s ? money(s.weekRevenue) : '—'}</div>
          <div className="stat-card__hint">{s ? `${s.weekCount} جلسة محجوزة` : ' '}</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel__head">
            <h2>مواعيد النهارده</h2>
            <div className="panel__actions">
              <span className="pill pill--brand">{relativeDay(today)}</span>
              <Link to="/admin/appointments" className="link-arrow" style={{ fontSize: 13.5 }}>
                كل المواعيد <IconArrow width="15" height="15" />
              </Link>
            </div>
          </div>
          {todayList.data && todayList.data.length === 0 && <Empty>مفيش مواعيد محجوزة النهارده لسه.</Empty>}
          <div className="appt-list">
            {(todayList.data || []).map((a) => (
              <ApptRow key={a.id} appt={a} onStatus={setStatus} />
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel__head">
            <h2>محتاجين تأكيد</h2>
            <div className="panel__actions">
              <span className="pill pill--warn">{pending.data ? pending.data.length : 0}</span>
            </div>
          </div>
          {pending.data && pending.data.length === 0 && <Empty>كله متأكد — مفيش حجوزات معلّقة.</Empty>}
          <div className="appt-list">
            {(pending.data || []).slice(0, 6).map((a) => (
              <ApptRow key={a.id} appt={a} onStatus={setStatus} showDate />
            ))}
          </div>
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--line-2)' }}>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>
              آخر حجز بيوصل من فورم الموقع على طول هنا. أكّد الحجز قبل الموعد بـ 24 ساعة على الأقل.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
