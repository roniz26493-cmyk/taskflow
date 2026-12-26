import { TaskList } from './TaskList'

export function GroupPreview({ group, labels, members }) {
  return (
    <section className="group-preview">
      <header className="group-header">
        <h2 className="group-title">{group.title}</h2>
        <span className="group-count">{group.tasks.length}</span>
      </header>
      <TaskList tasks={group.tasks} labels={labels} members={members} />
    </section>
  )
}
