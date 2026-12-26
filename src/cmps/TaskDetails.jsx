import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'

import { MemberAvatar } from './MemberAvatar'
import { ConfirmBox } from './ConfirmBox'
import { IconClose, IconClock, IconDescription, IconTrash, IconTag, IconUser } from './Icons'
import { formatShortDate } from '../services/util.service'

// Trello-like card details, shown as a modal over the board.
// Route: /board/:boardId/:groupId/:taskId
export function TaskDetails() {
  var { boardId, taskId } = useParams()
  var { onUpdateTask, onRemoveTask } = useOutletContext()
  var board = useSelector(storeState => storeState.boardModule.board)
  var navigate = useNavigate()

  // Which small panel is open: 'labels' | 'members' | 'date' | 'delete' | null
  var [openPanel, setOpenPanel] = useState(null)
  var [isEditingDesc, setIsEditingDesc] = useState(false)

  // Find the task in any group (it may have been dragged to another list)
  var group = board && board.groups.find(group => group.tasks.some(task => task.id === taskId))
  var task = group && group.tasks.find(task => task.id === taskId)

  function onClose() {
    navigate(`/board/${boardId}`)
  }

  useEffect(() => {
    function onKeyDown(ev) {
      if (ev.key !== 'Escape') return
      // Escape first closes an open panel or the description editor, then the modal
      if (openPanel || isEditingDesc) return
      navigate(`/board/${boardId}`)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [openPanel, isEditingDesc, boardId, navigate])

  if (!task) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <section className="task-details task-details-msg" onClick={ev => ev.stopPropagation()}>
          <p>This card was not found. It may have been deleted.</p>
          <button className="btn btn-primary" onClick={onClose}>Back to board</button>
        </section>
      </div>
    )
  }

  var labelIds = task.labelIds || []
  var memberIds = task.memberIds || []
  var taskLabels = board.labels.filter(label => labelIds.includes(label.id))
  var taskMembers = board.members.filter(member => memberIds.includes(member._id))
  var isOverdue = task.dueDate && new Date(task.dueDate) < new Date()

  function updateTask(fields) {
    onUpdateTask(group.id, { id: task.id, ...fields })
  }

  function onToggleLabel(labelId) {
    var newLabelIds = labelIds.includes(labelId) ? labelIds.filter(id => id !== labelId) : [...labelIds, labelId]
    updateTask({ labelIds: newLabelIds })
  }

  function onToggleMember(memberId) {
    var newMemberIds = memberIds.includes(memberId) ? memberIds.filter(id => id !== memberId) : [...memberIds, memberId]
    updateTask({ memberIds: newMemberIds })
  }

  function onTogglePanel(panel) {
    setOpenPanel(openPanel === panel ? null : panel)
  }

  function onRemove() {
    setOpenPanel(null)
    onRemoveTask(group.id, task.id)
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="task-details"
        role="dialog"
        aria-modal="true"
        aria-label={`Card: ${task.title}`}
        onClick={ev => ev.stopPropagation()}
      >
        <button className="btn btn-icon btn-close-modal" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>

        <header className="task-details-header">
          <TitleEditor key={task.id} title={task.title} onSave={title => updateTask({ title })} />
          <p className="task-details-group">in list <span>{group.title}</span></p>
        </header>

        <div className="task-details-body">
          <main className="task-details-main">
            {(taskMembers.length > 0 || taskLabels.length > 0 || task.dueDate) && (
              <div className="task-details-meta">
                {taskMembers.length > 0 && (
                  <section>
                    <h4>Members</h4>
                    <ul className="meta-members">
                      {taskMembers.map(member => (
                        <li key={member._id}><MemberAvatar member={member} /></li>
                      ))}
                    </ul>
                  </section>
                )}
                {taskLabels.length > 0 && (
                  <section>
                    <h4>Labels</h4>
                    <ul className="meta-labels">
                      {taskLabels.map(label => (
                        <li key={label.id} className="task-label" style={{ backgroundColor: label.color }}>
                          {label.title}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {task.dueDate && (
                  <section>
                    <h4>Due date</h4>
                    <span className={'meta-due' + (isOverdue ? ' overdue' : '')}>
                      <IconClock /> {formatShortDate(task.dueDate)}
                      {isOverdue && <span className="overdue-tag">Overdue</span>}
                    </span>
                  </section>
                )}
              </div>
            )}

            <section className="task-details-desc">
              <h3><IconDescription /> Description</h3>
              {isEditingDesc ? (
                <DescriptionEditor
                  description={task.description || ''}
                  onSave={description => {
                    updateTask({ description })
                    setIsEditingDesc(false)
                  }}
                  onCancel={() => setIsEditingDesc(false)}
                />
              ) : (
                <div
                  className={'desc-preview' + (task.description ? '' : ' empty')}
                  onClick={() => setIsEditingDesc(true)}
                  onKeyDown={ev => { if (ev.key === 'Enter') setIsEditingDesc(true) }}
                  role="button"
                  tabIndex="0"
                >
                  {task.description || 'Add a more detailed description...'}
                </div>
              )}
            </section>
          </main>

          <aside className="task-details-sidebar">
            <h4>Add to card</h4>

            <div className="sidebar-item">
              <button className="btn btn-sidebar" onClick={() => onTogglePanel('members')} aria-expanded={openPanel === 'members'}>
                <IconUser /> Members
              </button>
              {openPanel === 'members' && (
                <Panel title="Members" onClose={() => setOpenPanel(null)}>
                  {!board.members.length && <p className="panel-empty">This board has no members.</p>}
                  <ul className="panel-options">
                    {board.members.map(member => (
                      <li key={member._id}>
                        <button
                          className={'panel-option' + (memberIds.includes(member._id) ? ' selected' : '')}
                          onClick={() => onToggleMember(member._id)}
                          aria-pressed={memberIds.includes(member._id)}
                        >
                          <MemberAvatar member={member} />
                          <span>{member.fullname}</span>
                          {memberIds.includes(member._id) && <span className="check">✓</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
            </div>

            <div className="sidebar-item">
              <button className="btn btn-sidebar" onClick={() => onTogglePanel('labels')} aria-expanded={openPanel === 'labels'}>
                <IconTag /> Labels
              </button>
              {openPanel === 'labels' && (
                <Panel title="Labels" onClose={() => setOpenPanel(null)}>
                  {!board.labels.length && <p className="panel-empty">This board has no labels.</p>}
                  <ul className="panel-options">
                    {board.labels.map(label => (
                      <li key={label.id}>
                        <button
                          className={'panel-option panel-label' + (labelIds.includes(label.id) ? ' selected' : '')}
                          onClick={() => onToggleLabel(label.id)}
                          aria-pressed={labelIds.includes(label.id)}
                        >
                          <span className="label-swatch" style={{ backgroundColor: label.color }}>{label.title}</span>
                          {labelIds.includes(label.id) && <span className="check">✓</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
            </div>

            <div className="sidebar-item">
              <button className="btn btn-sidebar" onClick={() => onTogglePanel('date')} aria-expanded={openPanel === 'date'}>
                <IconClock /> Due date
              </button>
              {openPanel === 'date' && (
                <Panel title="Due date" onClose={() => setOpenPanel(null)}>
                  <DateEditor
                    dueDate={task.dueDate || ''}
                    onSave={dueDate => {
                      updateTask({ dueDate })
                      setOpenPanel(null)
                    }}
                  />
                </Panel>
              )}
            </div>

            <h4>Actions</h4>
            <div className="sidebar-item">
              <button className="btn btn-sidebar btn-sidebar-danger" onClick={() => onTogglePanel('delete')}>
                <IconTrash /> Delete
              </button>
              {openPanel === 'delete' && (
                <ConfirmBox
                  title="Delete card?"
                  msg="This card will be deleted. This cannot be undone."
                  onConfirm={onRemove}
                  onCancel={() => setOpenPanel(null)}
                />
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

// Title: edit in place, save on Enter or when leaving the field
function TitleEditor({ title, onSave }) {
  var [draft, setDraft] = useState(title)

  function onBlur() {
    var cleanTitle = draft.trim()
    if (!cleanTitle) return setDraft(title)
    if (cleanTitle !== title) onSave(cleanTitle)
  }

  function onKeyDown(ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault()
      ev.target.blur()
    }
  }

  return (
    <textarea
      className="task-details-title"
      rows="1"
      value={draft}
      onChange={ev => setDraft(ev.target.value)}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      aria-label="Card title"
    />
  )
}

function DescriptionEditor({ description, onSave, onCancel }) {
  var [draft, setDraft] = useState(description)

  function onKeyDown(ev) {
    if (ev.key === 'Escape') onCancel()
  }

  return (
    <div className="desc-editor">
      <textarea
        autoFocus
        rows="5"
        value={draft}
        onChange={ev => setDraft(ev.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Add a more detailed description..."
        aria-label="Description"
      />
      <div className="form-actions">
        <button className="btn btn-primary" onClick={() => onSave(draft.trim())}>Save</button>
        <button className="btn btn-subtle" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}

function DateEditor({ dueDate, onSave }) {
  var [draft, setDraft] = useState(dueDate)

  return (
    <div className="date-editor">
      <input type="date" value={draft} onChange={ev => setDraft(ev.target.value)} aria-label="Due date" />
      <div className="form-actions">
        <button className="btn btn-primary" onClick={() => onSave(draft)} disabled={!draft}>Save</button>
        {dueDate && <button className="btn btn-subtle" onClick={() => onSave('')}>Remove</button>}
      </div>
    </div>
  )
}

// Small popup panel under a sidebar button. Escape closes it.
function Panel({ title, onClose, children }) {
  useEffect(() => {
    function onKeyDown(ev) {
      if (ev.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="panel" role="dialog" aria-label={title}>
      <header>
        <h3>{title}</h3>
        <button className="btn btn-icon" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>
      {children}
    </div>
  )
}
