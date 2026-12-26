import { TaskPreview } from './TaskPreview'

export function TaskList({ tasks, groupId, labels, members, onUpdateTask, onRemoveTask }) {
  if (!tasks.length) return <p className="task-list-empty">No cards yet</p>

  return (
    <ul className="task-list">
      {tasks.map(task => (
        <li key={task.id}>
          <TaskPreview
            task={task}
            groupId={groupId}
            labels={labels}
            members={members}
            onUpdateTask={onUpdateTask}
            onRemoveTask={onRemoveTask}
          />
        </li>
      ))}
    </ul>
  )
}
