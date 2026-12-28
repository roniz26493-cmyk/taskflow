import { Droppable, Draggable } from '@hello-pangea/dnd'
import { GroupPreview } from './GroupPreview'
import { AddItemForm } from './AddItemForm'

export function GroupList({ groups, labels, members, filterBy, onAddGroup, onUpdateGroup, onRemoveGroup, onAddTask, onUpdateTask, onRemoveTask }) {
  return (
    <section className="group-list">
      {/* Lists can be dragged left and right */}
      <Droppable droppableId="board" direction="horizontal" type="group">
        {provided => (
          <ul className="group-list-items" ref={provided.innerRef} {...provided.droppableProps}>
            {groups.map((group, idx) => (
              <Draggable key={group.id} draggableId={group.id} index={idx}>
                {(provided, snapshot) => (
                  <li ref={provided.innerRef} {...provided.draggableProps}>
                    <GroupPreview
                      group={group}
                      labels={labels}
                      members={members}
                      filterBy={filterBy}
                      dragHandleProps={provided.dragHandleProps}
                      isDragging={snapshot.isDragging}
                      onUpdateGroup={onUpdateGroup}
                      onRemoveGroup={onRemoveGroup}
                      onAddTask={onAddTask}
                      onUpdateTask={onUpdateTask}
                      onRemoveTask={onRemoveTask}
                    />
                  </li>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>

      <div className="add-group">
        {!groups.length && <p className="board-empty-msg">This board has no lists yet. Add one to get started.</p>}
        <AddItemForm
          openLabel={groups.length ? 'Add another list' : 'Add a list'}
          placeholder="Enter list title..."
          submitLabel="Add list"
          onAdd={onAddGroup}
          className="add-group-form"
        />
      </div>
    </section>
  )
}
