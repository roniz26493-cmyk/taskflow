import { useState } from 'react'
import { MemberAvatar } from './MemberAvatar'
import { TaskEdit } from './TaskEdit'
import { IconClock, IconDescription, IconEdit } from './Icons'
import { formatShortDate } from '../services/util.service'

export function TaskPreview({ task, groupId, labels = [], members = [], onUpdateTask, onRemoveTask }) {
  var [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return (
      <TaskEdit
        task={task}
        labels={labels}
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

  var labelIds = task.labelIds || []
  var memberIds = task.memberIds || []
  var taskLabels = labels.filter(label => labelIds.includes(label.id))
  var taskMembers = members.filter(member => memberIds.includes(member._id))
  var isOverdue = task.dueDate && new Date(task.dueDate) < new Date()
  var hasBadges = task.dueDate || task.description || taskMembers.length > 0

  return (
    <article
      className="task-preview"
      onClick={() => setIsEditing(true)}
      onKeyDown={ev => { if (ev.key === 'Enter') setIsEditing(true) }}
      tabIndex="0"
      aria-label={`Edit card: ${task.title}`}
    >
      <span className="task-edit-icon" aria-hidden="true"><IconEdit /></span>

      {taskLabels.length > 0 && (
        <ul className="task-labels">
          {taskLabels.map(label => (
            <li
              key={label.id}
              className="task-label"
              style={{ backgroundColor: label.color }}
              title={label.title}
            >
              {label.title}
            </li>
          ))}
        </ul>
      )}

      <p className="task-title">{task.title}</p>

      {hasBadges && (
        <footer className="task-badges">
          {task.dueDate && (
            <span className={'badge badge-due' + (isOverdue ? ' overdue' : '')} title={isOverdue ? 'Overdue' : 'Due date'}>
              <IconClock /> {formatShortDate(task.dueDate)}
            </span>
          )}
          {task.description && (
            <span className="badge" title="This card has a description"><IconDescription /></span>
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
      )}
    </article>
  )
}
