import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'

import { MemberAvatar } from './MemberAvatar'
import { ConfirmBox } from './ConfirmBox'
import { TaskChecklists } from './TaskChecklists'
import { TaskAttachments } from './TaskAttachments'
import {
  IconClose, IconClock, IconDescription, IconTrash, IconTag, IconUser,
  IconCheck, IconChecklist, IconPaperclip, IconCover,
} from './Icons'
import {
  formatShortDate, getDueStatus, getLabelColor, getLabelColors,
  makeId, isValidUrl, isImageUrl, getLinkName,
} from '../services/util.service'

var DUE_TAGS = { complete: 'Complete', overdue: 'Overdue', soon: 'Due soon' }

// Trello-like card details, shown as a modal over the board.
// Route: /board/:boardId/:groupId/:taskId
export function TaskDetails() {
  var { boardId, taskId } = useParams()
  var { onUpdateTask, onRemoveTask } = useOutletContext()
  var board = useSelector(storeState => storeState.boardModule.board)
  var navigate = useNavigate()

  // Which small panel is open: 'members' | 'labels' | 'checklist' | 'date' | 'attachment' | 'cover' | 'delete' | null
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
      // Escape first closes an open panel, the description editor or a form field, then the modal
      if (openPanel || isEditingDesc) return
      if (ev.target.closest && ev.target.closest('input, textarea')) return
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

  // Cards from older data or the server may miss the newer fields
  var labelIds = task.labelIds || []
  var memberIds = task.memberIds || []
  var checklists = task.checklists || []
  var attachments = task.attachments || []
  var cover = { color: '', imgUrl: '', ...task.cover }
  var taskLabels = board.labels.filter(label => labelIds.includes(label.id))
  var taskMembers = board.members.filter(member => memberIds.includes(member._id))
  var dueStatus = getDueStatus(task.dueDate, task.dueComplete)

  function updateTask(fields) {
    onUpdateTask(group.id, { id: task.id, ...fields })
  }

  // Adds the id if it is missing, removes it if it is there
  function getToggled(ids, id) {
    return ids.includes(id) ? ids.filter(currId => currId !== id) : [...ids, id]
  }

  function onTogglePanel(panel) {
    setOpenPanel(openPanel === panel ? null : panel)
  }

  function onAddChecklist(title) {
    updateTask({ checklists: [...checklists, { id: makeId(), title, todos: [] }] })
    setOpenPanel(null)
  }

  function onAddAttachment(url, name) {
    var attachment = { id: makeId(), name: name || getLinkName(url), url, isImage: isImageUrl(url), createdAt: Date.now() }
    var fields = { attachments: [attachment, ...attachments] }
    // Like Trello, the first image attached becomes the cover
    if (attachment.isImage && !cover.imgUrl && !cover.color) fields.cover = { ...cover, imgUrl: url }
    updateTask(fields)
    setOpenPanel(null)
  }

  function onRemoveAttachment(attachmentId) {
    var attachment = attachments.find(currAttachment => currAttachment.id === attachmentId)
    var fields = { attachments: attachments.filter(currAttachment => currAttachment.id !== attachmentId) }
    if (attachment && attachment.url === cover.imgUrl) fields.cover = { ...cover, imgUrl: '' }
    updateTask(fields)
  }

  function onRemove() {
    setOpenPanel(null)
    onRemoveTask(group.id, task.id)
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className={'task-details' + (cover.imgUrl || cover.color ? ' has-cover' : '')}
        role="dialog"
        aria-modal="true"
        aria-label={`Card: ${task.title}`}
        onClick={ev => ev.stopPropagation()}
      >
        {cover.imgUrl && (
          <div className="task-details-cover img"><img src={cover.imgUrl} alt="" /></div>
        )}
        {!cover.imgUrl && cover.color && (
          <div className="task-details-cover" style={{ backgroundColor: cover.color }} />
        )}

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
                        <li key={label.id} className="task-label" style={{ backgroundColor: getLabelColor(label.color) }}>
                          {label.title}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {task.dueDate && (
                  <section>
                    <h4>Due date</h4>
                    <div className="meta-due">
                      <input
                        type="checkbox"
                        checked={!!task.dueComplete}
                        onChange={ev => updateTask({ dueComplete: ev.target.checked })}
                        aria-label="Mark due date complete"
                      />
                      <button className="btn meta-due-date" onClick={() => onTogglePanel('date')}>
                        {formatShortDate(task.dueDate)}
                        {dueStatus && <span className={'due-tag ' + dueStatus}>{DUE_TAGS[dueStatus]}</span>}
                      </button>
                    </div>
                  </section>
                )}
              </div>
            )}

            <section className="task-details-section">
              <header className="section-header">
                <h3><IconDescription /> Description</h3>
              </header>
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

            {attachments.length > 0 && (
              <TaskAttachments
                attachments={attachments}
                coverImgUrl={cover.imgUrl}
                onRemove={onRemoveAttachment}
                onToggleCover={url => updateTask({ cover: { ...cover, imgUrl: cover.imgUrl === url ? '' : url } })}
              />
            )}

            <TaskChecklists checklists={checklists} onChange={newChecklists => updateTask({ checklists: newChecklists })} />
          </main>

          <aside className="task-details-sidebar">
            <h4>Add to card</h4>

            <SidebarItem isOpen={openPanel === 'members'} onToggle={() => onTogglePanel('members')} onClose={() => setOpenPanel(null)} icon={<IconUser />} label="Members">
              {!board.members.length && <p className="panel-empty">This board has no members.</p>}
              <ul className="panel-options">
                {board.members.map(member => (
                  <li key={member._id}>
                    <button
                      className={'panel-option' + (memberIds.includes(member._id) ? ' selected' : '')}
                      onClick={() => updateTask({ memberIds: getToggled(memberIds, member._id) })}
                      aria-pressed={memberIds.includes(member._id)}
                    >
                      <MemberAvatar member={member} />
                      <span>{member.fullname}</span>
                      {memberIds.includes(member._id) && <IconCheck />}
                    </button>
                  </li>
                ))}
              </ul>
            </SidebarItem>

            <SidebarItem isOpen={openPanel === 'labels'} onToggle={() => onTogglePanel('labels')} onClose={() => setOpenPanel(null)} icon={<IconTag />} label="Labels">
              {!board.labels.length && <p className="panel-empty">This board has no labels.</p>}
              <ul className="panel-options">
                {board.labels.map(label => (
                  <li key={label.id}>
                    <button
                      className={'panel-option panel-label' + (labelIds.includes(label.id) ? ' selected' : '')}
                      onClick={() => updateTask({ labelIds: getToggled(labelIds, label.id) })}
                      aria-pressed={labelIds.includes(label.id)}
                    >
                      <span className="label-swatch" style={{ backgroundColor: getLabelColor(label.color) }}>{label.title}</span>
                      {labelIds.includes(label.id) && <IconCheck />}
                    </button>
                  </li>
                ))}
              </ul>
            </SidebarItem>

            <SidebarItem isOpen={openPanel === 'checklist'} onToggle={() => onTogglePanel('checklist')} onClose={() => setOpenPanel(null)} icon={<IconChecklist />} label="Checklist">
              <TitleForm label="Title" initialValue="Checklist" submitLabel="Add" onSubmit={onAddChecklist} />
            </SidebarItem>

            <SidebarItem isOpen={openPanel === 'date'} onToggle={() => onTogglePanel('date')} onClose={() => setOpenPanel(null)} icon={<IconClock />} label="Dates">
              <DateEditor
                dueDate={task.dueDate || ''}
                onSave={dueDate => {
                  updateTask({ dueDate, dueComplete: dueDate ? !!task.dueComplete : false })
                  setOpenPanel(null)
                }}
              />
            </SidebarItem>

            <SidebarItem isOpen={openPanel === 'attachment'} onToggle={() => onTogglePanel('attachment')} onClose={() => setOpenPanel(null)} icon={<IconPaperclip />} label="Attachment">
              <AttachmentForm onAdd={onAddAttachment} />
            </SidebarItem>

            <SidebarItem isOpen={openPanel === 'cover'} onToggle={() => onTogglePanel('cover')} onClose={() => setOpenPanel(null)} icon={<IconCover />} label="Cover">
              <CoverEditor
                cover={cover}
                imageUrls={attachments.filter(attachment => attachment.isImage).map(attachment => attachment.url)}
                onChange={newCover => updateTask({ cover: newCover })}
              />
            </SidebarItem>

            <h4>Actions</h4>
            <div className="sidebar-item">
              <button className="btn btn-action btn-sidebar-danger" onClick={() => onTogglePanel('delete')}>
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

// A sidebar button with its popup panel
function SidebarItem({ isOpen, onToggle, onClose, icon, label, children }) {
  return (
    <div className="sidebar-item">
      <button className="btn btn-action" onClick={onToggle} aria-expanded={isOpen}>
        {icon} {label}
      </button>
      {isOpen && <Panel title={label} onClose={onClose}>{children}</Panel>}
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
      <label className="popover-label" htmlFor="due-date">Due date</label>
      <input id="due-date" className="input" type="date" value={draft} onChange={ev => setDraft(ev.target.value)} />
      <div className="form-actions">
        <button className="btn btn-primary" onClick={() => onSave(draft)} disabled={!draft}>Save</button>
        {dueDate && <button className="btn btn-subtle" onClick={() => onSave('')}>Remove</button>}
      </div>
    </div>
  )
}

// One text field with a submit button (used for a new checklist title)
function TitleForm({ label, initialValue, submitLabel, onSubmit }) {
  var [value, setValue] = useState(initialValue)

  function onFormSubmit(ev) {
    ev.preventDefault()
    if (value.trim()) onSubmit(value.trim())
  }

  return (
    <form className="panel-form" onSubmit={onFormSubmit}>
      <label className="popover-label" htmlFor="panel-title">{label}</label>
      <input id="panel-title" className="input" autoFocus value={value} onChange={ev => setValue(ev.target.value)} maxLength={100} />
      <button className="btn btn-primary" type="submit">{submitLabel}</button>
    </form>
  )
}

function AttachmentForm({ onAdd }) {
  var [url, setUrl] = useState('')
  var [name, setName] = useState('')
  var cleanUrl = url.trim()
  var isValid = isValidUrl(cleanUrl)

  function onSubmit(ev) {
    ev.preventDefault()
    if (isValid) onAdd(cleanUrl, name.trim())
  }

  return (
    <form className="panel-form" onSubmit={onSubmit}>
      <label className="popover-label" htmlFor="attachment-url">Paste a link (web page or image)</label>
      <input id="attachment-url" className="input" autoFocus value={url} onChange={ev => setUrl(ev.target.value)} placeholder="https://..." />
      {cleanUrl && !isValid && <p className="panel-error">Enter a link that starts with http:// or https://</p>}
      <label className="popover-label" htmlFor="attachment-name">Display text (optional)</label>
      <input id="attachment-name" className="input" value={name} onChange={ev => setName(ev.target.value)} maxLength={100} />
      <button className="btn btn-primary" type="submit" disabled={!isValid}>Insert</button>
    </form>
  )
}

function CoverEditor({ cover, imageUrls, onChange }) {
  var [imgUrl, setImgUrl] = useState('')
  var cleanUrl = imgUrl.trim()

  return (
    <div className="cover-editor">
      {(cover.color || cover.imgUrl) && (
        <button className="btn btn-block" onClick={() => onChange({ color: '', imgUrl: '' })}>Remove cover</button>
      )}

      <p className="popover-label">Colors</p>
      <ul className="cover-colors">
        {getLabelColors().map(color => (
          <li key={color}>
            <button
              className={'cover-color' + (cover.color === color && !cover.imgUrl ? ' selected' : '')}
              style={{ backgroundColor: color }}
              onClick={() => onChange({ color, imgUrl: '' })}
              aria-label={`Cover color ${color}`}
            />
          </li>
        ))}
      </ul>

      {imageUrls.length > 0 && (
        <>
          <p className="popover-label">Attachments</p>
          <ul className="cover-images">
            {imageUrls.map(url => (
              <li key={url}>
                <button
                  className={'cover-image' + (cover.imgUrl === url ? ' selected' : '')}
                  onClick={() => onChange({ ...cover, imgUrl: url })}
                  aria-label="Use this image as cover"
                >
                  <img src={url} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <form onSubmit={ev => {
        ev.preventDefault()
        if (isValidUrl(cleanUrl)) onChange({ ...cover, imgUrl: cleanUrl })
      }}>
        <label className="popover-label" htmlFor="cover-url">Image link</label>
        <input id="cover-url" className="input" value={imgUrl} onChange={ev => setImgUrl(ev.target.value)} placeholder="https://..." />
        <button className="btn btn-block" type="submit" disabled={!isValidUrl(cleanUrl)}>Use image</button>
      </form>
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
    <div className="panel popover" role="dialog" aria-label={title}>
      <header className="popover-header">
        <h3>{title}</h3>
        <button className="btn btn-icon" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>
      {children}
    </div>
  )
}
