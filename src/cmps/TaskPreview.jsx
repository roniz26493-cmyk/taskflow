import { MemberAvatar } from './MemberAvatar'
import { formatShortDate } from '../services/util.service'

export function TaskPreview({ task, labels = [], members = [] }) {
  var labelIds = task.labelIds || []
  var memberIds = task.memberIds || []
  var taskLabels = labels.filter(label => labelIds.includes(label.id))
  var taskMembers = members.filter(member => memberIds.includes(member._id))
  var isOverdue = task.dueDate && new Date(task.dueDate) < new Date()
  var hasBadges = task.dueDate || task.description || taskMembers.length > 0

  return (
    <article className="task-preview">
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
            <span className={'badge-due' + (isOverdue ? ' overdue' : '')} title="Due date">
              🕒 {formatShortDate(task.dueDate)}
            </span>
          )}
          {task.description && <span className="badge-desc" title="This card has a description">≡</span>}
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
