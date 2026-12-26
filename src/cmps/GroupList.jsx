import { GroupPreview } from './GroupPreview'
import { AddItemForm } from './AddItemForm'

export function GroupList({ groups, labels, members, onAddGroup, onUpdateGroup, onRemoveGroup, onAddTask, onUpdateTask, onRemoveTask }) {
  return (
    <ul className="group-list">
      {groups.map(group => (
        <li key={group.id}>
          <GroupPreview
            group={group}
            labels={labels}
            members={members}
            onUpdateGroup={onUpdateGroup}
            onRemoveGroup={onRemoveGroup}
            onAddTask={onAddTask}
            onUpdateTask={onUpdateTask}
            onRemoveTask={onRemoveTask}
          />
        </li>
      ))}

      <li className="add-group">
        {!groups.length && <p className="board-empty-msg">This board has no lists yet. Add one to get started.</p>}
        <AddItemForm
          openLabel={groups.length ? 'Add another list' : 'Add a list'}
          placeholder="Enter list title..."
          submitLabel="Add list"
          onAdd={onAddGroup}
          className="add-group-form"
        />
      </li>
    </ul>
  )
}
