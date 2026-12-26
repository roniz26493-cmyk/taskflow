import { useState } from 'react'
import { ConfirmBox } from './ConfirmBox'
import { IconTrash } from './Icons'

// Inline "quick edit" for a card: title, labels and due date
export function TaskEdit({ task, labels, onSave, onRemove, onClose }) {
  var [title, setTitle] = useState(task.title)
  var [dueDate, setDueDate] = useState(task.dueDate || '')
  var [labelIds, setLabelIds] = useState(task.labelIds || [])
  var [isConfirmOpen, setIsConfirmOpen] = useState(false)

  function onSubmit(ev) {
    ev.preventDefault()
    var cleanTitle = title.trim()
    if (!cleanTitle) return
    onSave({ id: task.id, title: cleanTitle, dueDate, labelIds })
  }

  function onToggleLabel(labelId) {
    if (labelIds.includes(labelId)) {
      setLabelIds(labelIds.filter(id => id !== labelId))
    } else {
      setLabelIds([...labelIds, labelId])
    }
  }

  function onKeyDown(ev) {
    if (ev.key === 'Escape' && !isConfirmOpen) onClose()
    if (ev.key === 'Enter' && !ev.shiftKey && ev.target.tagName === 'TEXTAREA') onSubmit(ev)
  }

  return (
    <form className="task-edit" onSubmit={onSubmit} onKeyDown={onKeyDown}>
      <textarea
        className="task-edit-title"
        autoFocus
        rows="3"
        value={title}
        onChange={ev => setTitle(ev.target.value)}
        aria-label="Card title"
      />

      {labels.length > 0 && (
        <fieldset className="task-edit-labels">
          <legend>Labels</legend>
          {labels.map(label => (
            <button
              key={label.id}
              type="button"
              className={'label-option' + (labelIds.includes(label.id) ? ' selected' : '')}
              style={{ backgroundColor: label.color }}
              onClick={() => onToggleLabel(label.id)}
              aria-pressed={labelIds.includes(label.id)}
            >
              {label.title}
            </button>
          ))}
        </fieldset>
      )}

      <label className="task-edit-date">
        Due date
        <input type="date" value={dueDate} onChange={ev => setDueDate(ev.target.value)} />
      </label>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit">Save</button>
        <button className="btn btn-subtle" type="button" onClick={onClose}>Cancel</button>
        <button
          className="btn btn-icon btn-task-delete"
          type="button"
          onClick={() => setIsConfirmOpen(true)}
          title="Delete card"
          aria-label="Delete card"
        >
          <IconTrash />
        </button>
      </div>

      {isConfirmOpen && (
        <ConfirmBox
          title="Delete card?"
          msg="This card will be deleted. This cannot be undone."
          onConfirm={onRemove}
          onCancel={() => setIsConfirmOpen(false)}
        />
      )}
    </form>
  )
}
