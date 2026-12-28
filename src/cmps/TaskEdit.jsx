import { useState } from 'react'
import { ConfirmBox } from './ConfirmBox'
import { MemberAvatar } from './MemberAvatar'
import { IconTrash, IconCheck } from './Icons'
import { getLabelColor, getLabelColors } from '../services/util.service'

// Inline "quick edit" for a card: title, labels, members, due date and cover color.
// It changes the same fields as the card details modal.
export function TaskEdit({ task, labels, members = [], onSave, onRemove, onClose }) {
  var [title, setTitle] = useState(task.title)
  var [dueDate, setDueDate] = useState(task.dueDate || '')
  var [dueComplete, setDueComplete] = useState(!!task.dueComplete)
  var [labelIds, setLabelIds] = useState(task.labelIds || [])
  var [memberIds, setMemberIds] = useState(task.memberIds || [])
  var [coverColor, setCoverColor] = useState((task.cover && task.cover.color) || '')
  var [isConfirmOpen, setIsConfirmOpen] = useState(false)

  function onSubmit(ev) {
    ev.preventDefault()
    var cleanTitle = title.trim()
    if (!cleanTitle) return
    // A cover color replaces an image cover, like Trello
    var oldImgUrl = (task.cover && task.cover.imgUrl) || ''
    var cover = coverColor ? { color: coverColor, imgUrl: '' } : { color: '', imgUrl: oldImgUrl }
    onSave({
      id: task.id,
      title: cleanTitle,
      dueDate,
      dueComplete: dueDate ? dueComplete : false,
      labelIds,
      memberIds,
      cover,
    })
  }

  // Adds the id if it is missing, removes it if it is there
  function getToggled(ids, id) {
    return ids.includes(id) ? ids.filter(currId => currId !== id) : [...ids, id]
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
        <fieldset className="task-edit-section">
          <legend>Labels</legend>
          {labels.map(label => (
            <button
              key={label.id}
              type="button"
              className={'label-option' + (labelIds.includes(label.id) ? ' selected' : '')}
              style={{ backgroundColor: getLabelColor(label.color) }}
              onClick={() => setLabelIds(getToggled(labelIds, label.id))}
              aria-pressed={labelIds.includes(label.id)}
            >
              {label.title}
            </button>
          ))}
        </fieldset>
      )}

      {members.length > 0 && (
        <fieldset className="task-edit-section">
          <legend>Members</legend>
          {members.map(member => (
            <button
              key={member._id}
              type="button"
              className={'member-option' + (memberIds.includes(member._id) ? ' selected' : '')}
              onClick={() => setMemberIds(getToggled(memberIds, member._id))}
              aria-pressed={memberIds.includes(member._id)}
              aria-label={member.fullname}
            >
              <MemberAvatar member={member} />
            </button>
          ))}
        </fieldset>
      )}

      <div className="task-edit-date">
        <label>
          Due date
          <input type="date" value={dueDate} onChange={ev => setDueDate(ev.target.value)} />
        </label>
        {dueDate && (
          <label className="task-edit-complete">
            <input type="checkbox" checked={dueComplete} onChange={ev => setDueComplete(ev.target.checked)} />
            Complete
          </label>
        )}
      </div>

      <fieldset className="task-edit-section">
        <legend>Cover</legend>
        {getLabelColors().map(color => (
          <button
            key={color}
            type="button"
            className={'cover-option' + (color === coverColor ? ' selected' : '')}
            style={{ backgroundColor: color }}
            onClick={() => setCoverColor(color === coverColor ? '' : color)}
            aria-pressed={color === coverColor}
            aria-label={`Cover ${color}`}
          >
            {color === coverColor && <IconCheck size={12} />}
          </button>
        ))}
      </fieldset>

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
