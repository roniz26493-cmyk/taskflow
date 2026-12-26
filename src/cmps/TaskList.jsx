import { TaskPreview } from './TaskPreview'

export function TaskList({ tasks, labels, members }) {
  if (!tasks.length) return <p className="task-list-empty">No cards yet</p>

  return (
    <ul className="task-list">
      {tasks.map(task => (
        <li key={task.id}>
          <TaskPreview task={task} labels={labels} members={members} />
        </li>
      ))}
    </ul>
  )
}
