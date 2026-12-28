import { useEffect } from 'react'
import { IconClose } from './Icons'

// Small in-page confirmation popup (used instead of window.confirm)
export function ConfirmBox({ title, msg, confirmLabel = 'Delete', onConfirm, onCancel }) {

  useEffect(() => {
    function onKeyDown(ev) {
      if (ev.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  return (
    <div className="confirm-box popover" role="dialog" aria-label={title} onClick={ev => ev.stopPropagation()}>
      <header className="popover-header">
        <h3>{title}</h3>
        <button className="btn btn-icon" onClick={onCancel} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>
      <p>{msg}</p>
      <button className="btn btn-danger btn-block" onClick={onConfirm}>{confirmLabel}</button>
    </div>
  )
}
