import { useEffect } from 'react'
import { STATUS } from '../lib/helpers.js'
import { IconClose } from './icons.jsx'

export function StatusPill({ status }) {
  const s = STATUS[status] || STATUS.pending
  return <span className={`pill pill--${s.tone}`}>{s.label}</span>
}

export function Modal({ title, subtitle, onClose, children, footer, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={wide ? { maxWidth: 640 } : undefined} role="dialog" aria-modal="true">
        <div className="modal__head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="قفل">
            <IconClose width="17" height="17" />
          </button>
        </div>
        {children}
        {footer && <div className="modal__actions">{footer}</div>}
      </div>
    </div>
  )
}

export function Empty({ children }) {
  return <div className="panel__empty">{children}</div>
}
