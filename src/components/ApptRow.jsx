import { StatusPill } from './admin-ui.jsx'
import { timeLabel, whatsappLink } from '../lib/helpers.js'
import { IconCheck, IconClose, IconWhatsapp, IconCalendar } from './icons.jsx'

export default function ApptRow({ appt, onStatus, showDate = false }) {
  return (
    <div className="appt-row">
      <div className="appt-row__time">
        {timeLabel(appt.time)}
        {showDate && <small>{appt.date.slice(5).replace('-', '/')}</small>}
      </div>
      <div className="appt-row__name">
        <strong>{appt.patient_name}</strong>
        <span dir="ltr">{appt.phone}</span>
      </div>
      <div className="appt-row__service">
        {appt.service_name}
        <small>{appt.doctor_name}</small>
      </div>
      <div className="appt-row__status">
        <StatusPill status={appt.status} />
      </div>
      <div className="appt-row__actions">
        <a
          className="icon-btn"
          href={whatsappLink(appt.phone, `مرحباً ${appt.patient_name}، بخصوص موعدك في مركز مدى`)}
          target="_blank"
          rel="noreferrer"
          title="واتساب"
        >
          <IconWhatsapp width="16" height="16" />
        </a>
        {appt.status === 'pending' && (
          <button className="icon-btn icon-btn--ok" onClick={() => onStatus(appt, 'confirmed')} title="تأكيد">
            <IconCheck width="16" height="16" />
          </button>
        )}
        {appt.status === 'confirmed' && (
          <button className="icon-btn icon-btn--ok" onClick={() => onStatus(appt, 'done')} title="تمت الجلسة">
            <IconCalendar width="16" height="16" />
          </button>
        )}
        {appt.status !== 'cancelled' && appt.status !== 'done' && (
          <button className="icon-btn icon-btn--bad" onClick={() => onStatus(appt, 'cancelled')} title="إلغاء">
            <IconClose width="16" height="16" />
          </button>
        )}
      </div>
    </div>
  )
}
