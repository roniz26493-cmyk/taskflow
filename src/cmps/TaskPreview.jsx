import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MemberAvatar } from './MemberAvatar'
import { TaskEdit } from './TaskEdit'
import { IconClock, IconDescription, IconEdit, IconChecklist, IconPaperclip } from './Icons'
import { formatShortDate, getDueStatus, getChecklistCounts, getLabelColor } from '../services/util.service'

var DUE_TITLES = { complete: 'This card is complete', overdue: 'This card is past due', soon: 'This card is due soon', '': 'Due date' }

export function TaskPreview({ task, groupId, labels = [], members = [], isDragging = false, onUpdateTask, onRemoveTask }) {
  var [isEditing, setIsEditing] = useState(false)
  var { boardId } = useParams()
  var navigate = useNavigate()

  function onOpenDetails() {
    navigate(`/board/${boardId}/${groupId}/${task.id}`)
  }

  function onOpenQuickEdit(ev) {
    // Don't also open the details modal
    ev.stopPropagation()
    setIsEditing(true)
  }

  if (isEditing) {
    return (
      <TaskEdit
        task={task}
        labels={labels}
        members={members}
        onSave={taskToSave => {
          setIsEditing(false)
          onUpdateTask(groupId, taskToSave)
        }}
        onRemove={() => {
          setIsEditing(false)
          onRemoveTask(groupId, task.id)
        }}
        onClose={() => setIsEditing(false)}
      />
    )
  }

  // Cards from older data or the server may miss the newer fields
  var labelIds = task.labelIds || []
  var memberIds = task.memberIds || []
  var cover = task.cover || {}
  var attachments = task.attachments || []
  var taskLabels = labels.filter(label => labelIds.includes(label.id))
  var taskMembers = members.filter(member => memberIds.includes(member._id))
  var dueStatus = getDueStatus(task.dueDate, task.dueComplete)
  var checklist = getChecklistCounts(task.checklists)
  var hasBadges = task.dueDate || task.description || checklist.total || attachments.length || taskMembers.length

  return (
    <article
      className={'task-preview' + (isDragging ? ' is-dragging' : '') + (cover.imgUrl || cover.color ? ' has-cover' : '')}
      onClick={onOpenDetails}
      aria-label={`Open card: ${task.title}`}
    >
      {cover.imgUrl && <img className="task-cover-img" src={cover.imgUrl} alt="" loading="lazy" />}
      {!cover.imgUrl && cover.color && <div className="task-cover-color" style={{ backgroundColor: cover.color }} />}

      <button
        className="task-edit-icon"
        onClick={onOpenQuickEdit}
        title="Quick edit"
        aria-label="Quick edit card"
      >
        <IconEdit />
      </button>

      <div className="task-body">
        {taskLabels.length > 0 && (
          <ul className="task-labels">
            {taskLabels.map(label => (
              <li
                key={label.id}
                className="task-label"
                style={{ backgroundColor: getLabelColor(label.color) }}
                title={label.title}
              >
                {label.title}
              </li>
            ))}
          </ul>
        )}

        <p className="task-title">{task.title}</p>

        {hasBadges ? (
          <footer className="task-badges">
            {task.dueDate && (
              <span className={'badge badge-due ' + dueStatus} title={DUE_TITLES[dueStatus]}>
                <IconClock /> {formatShortDate(task.dueDate)}
              </span>
            )}
            {task.description && (
              <span className="badge" title="This card has a description"><IconDescription /></span>
            )}
            {attachments.length > 0 && (
              <span className="badge" title="Attachments"><IconPaperclip /> {attachments.length}</span>
            )}
            {checklist.total > 0 && (
              <span
                className={'badge badge-checklist' + (checklist.done === checklist.total ? ' complete' : '')}
                title="Checklist items"
              >
                <IconChecklist /> {checklist.done}/{checklist.total}
              </span>
            )}
            {taskMembers.length > 0 && (
              <ul className="task-members">
                {taskMembers.map(member => (
                  <li key={member._id}>
                    <MemberAvatar member={member} />
                  </li>
                ))}
              </ul>
            )}
          </footer>
        ) : null}
      </div>
    </article>
  )
}
