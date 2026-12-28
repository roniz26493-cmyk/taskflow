import { useNavigate, useParams } from 'react-router-dom'
import { Droppable, Draggable } from '@hello-pangea/dnd'
import { TaskPreview } from './TaskPreview'
import { filterTasks, isFilterActive } from '../services/board/board.util'

export function TaskList({ tasks, groupId, labels, members, filterBy, onUpdateTask, onRemoveTask }) {
  var { boardId } = useParams()
  var navigate = useNavigate()
  // While a filter is on, only matching cards are shown and dragging is off
  // (drop positions would not match the full list)
  var isFiltered = isFilterActive(filterBy)
  var shownTasks = filterTasks(tasks, filterBy)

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
          {shownTasks.map((task, idx) => (
            <Draggable key={task.id} draggableId={task.id} index={idx} isDragDisabled={isFiltered}>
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
          {!shownTasks.length && !snapshot.isDraggingOver && (
            <li className="task-list-empty">{isFiltered && tasks.length ? 'No matching cards' : 'No cards yet'}</li>
          )}
        </ul>
      )}
    </Droppable>
  )
}
