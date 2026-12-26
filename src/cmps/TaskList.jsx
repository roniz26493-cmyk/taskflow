import { useNavigate, useParams } from 'react-router-dom'
import { Droppable, Draggable } from '@hello-pangea/dnd'
import { TaskPreview } from './TaskPreview'

export function TaskList({ tasks, groupId, labels, members, onUpdateTask, onRemoveTask }) {
  var { boardId } = useParams()
  var navigate = useNavigate()

  // The focused card (drag handle) opens with Enter. Space is used to drag with the keyboard.
  function onCardKeyDown(ev, taskId) {
    if (ev.key === 'Enter' && ev.target === ev.currentTarget) navigate(`/board/${boardId}/${groupId}/${taskId}`)
  }

  return (
    // The list id is the group id, so onDragEnd knows where a card came from and where it went
    <Droppable droppableId={groupId} type="task">
      {(provided, snapshot) => (
        <ul
          className={'task-list' + (snapshot.isDraggingOver ? ' is-drag-over' : '')}
          ref={provided.innerRef}
          {...provided.droppableProps}
        >
          {tasks.map((task, idx) => (
            <Draggable key={task.id} draggableId={task.id} index={idx}>
              {(provided, snapshot) => (
                <li
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  {...provided.dragHandleProps}
                  onKeyDown={ev => onCardKeyDown(ev, task.id)}
                  aria-label={`Card: ${task.title}. Press Enter to open, Space to drag.`}
                >
                  <TaskPreview
                    task={task}
                    groupId={groupId}
                    labels={labels}
                    members={members}
                    isDragging={snapshot.isDragging}
                    onUpdateTask={onUpdateTask}
                    onRemoveTask={onRemoveTask}
                  />
                </li>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
          {!tasks.length && !snapshot.isDraggingOver && <li className="task-list-empty">No cards yet</li>}
        </ul>
      )}
    </Droppable>
  )
}
