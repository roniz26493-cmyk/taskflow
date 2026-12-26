import { useState } from 'react'
import { IconPlus, IconClose } from './Icons'

// Trello-style "+ Add ..." button that opens a small inline form.
// The form stays open after adding, so the user can add several items quickly.
export function AddItemForm({ openLabel, placeholder, submitLabel, onAdd, isMultiline = false, className = '' }) {
  var [isOpen, setIsOpen] = useState(false)
  var [title, setTitle] = useState('')

  function onSubmit(ev) {
    ev.preventDefault()
    var cleanTitle = title.trim()
    if (!cleanTitle) return
    onAdd(cleanTitle)
    setTitle('')
  }

  function onClose() {
    setIsOpen(false)
    setTitle('')
  }

  function onKeyDown(ev) {
    if (ev.key === 'Escape') onClose()
    // In a textarea, Enter adds the item and Shift+Enter starts a new line
    if (isMultiline && ev.key === 'Enter' && !ev.shiftKey) onSubmit(ev)
  }

  if (!isOpen) {
    return (
      <button className={'btn-open-add ' + className} onClick={() => setIsOpen(true)}>
        <IconPlus /> {openLabel}
      </button>
    )
  }

  var inputProps = {
    autoFocus: true,
    placeholder,
    value: title,
    onChange: ev => setTitle(ev.target.value),
    onKeyDown,
    'aria-label': placeholder,
  }

  return (
    <form className={'add-item-form ' + className} onSubmit={onSubmit}>
      {isMultiline ? <textarea rows="2" {...inputProps} /> : <input type="text" {...inputProps} />}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit">{submitLabel}</button>
        <button className="btn btn-icon" type="button" onClick={onClose} title="Cancel" aria-label="Cancel">
          <IconClose />
        </button>
      </div>
    </form>
  )
}
