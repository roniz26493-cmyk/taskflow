import { useState } from 'react'
import { AddItemForm } from './AddItemForm'
import { ConfirmBox } from './ConfirmBox'
import { IconChecklist, IconTrash } from './Icons'
import { makeId } from '../services/util.service'

// The checklists of a card. Every change sends the whole new checklists array to onChange.
export function TaskChecklists({ checklists, onChange }) {
  function updateChecklist(checklistId, getUpdated) {
    onChange(checklists.map(checklist => checklist.id === checklistId ? getUpdated(checklist) : checklist))
  }

  function onRemoveChecklist(checklistId) {
    onChange(checklists.filter(checklist => checklist.id !== checklistId))
  }

  function onAddTodo(checklistId, title) {
    updateChecklist(checklistId, checklist => ({
      ...checklist,
      todos: [...(checklist.todos || []), { id: makeId(), title, isDone: false }],
    }))
  }

  function onToggleTodo(checklistId, todoId) {
    updateChecklist(checklistId, checklist => ({
      ...checklist,
      todos: (checklist.todos || []).map(todo => todo.id === todoId ? { ...todo, isDone: !todo.isDone } : todo),
    }))
  }

  function onRemoveTodo(checklistId, todoId) {
    updateChecklist(checklistId, checklist => ({
      ...checklist,
      todos: (checklist.todos || []).filter(todo => todo.id !== todoId),
    }))
  }

  return (
    <>
      {checklists.map(checklist => (
        <Checklist
          key={checklist.id}
          checklist={checklist}
          onRemove={() => onRemoveChecklist(checklist.id)}
          onAddTodo={title => onAddTodo(checklist.id, title)}
          onToggleTodo={todoId => onToggleTodo(checklist.id, todoId)}
          onRemoveTodo={todoId => onRemoveTodo(checklist.id, todoId)}
        />
      ))}
    </>
  )
}

function Checklist({ checklist, onRemove, onAddTodo, onToggleTodo, onRemoveTodo }) {
  var [isConfirmOpen, setIsConfirmOpen] = useState(false)
  // Older or partial data may miss todos
  var todos = checklist.todos || []
  var doneCount = todos.filter(todo => todo.isDone).length
  var percent = todos.length ? Math.round(doneCount / todos.length * 100) : 0

  return (
    <section className="task-details-section checklist">
      <header className="section-header">
        <h3><IconChecklist size={20} /> {checklist.title}</h3>
        <div className="section-header-action">
          <button className="btn" onClick={() => setIsConfirmOpen(true)}>Delete</button>
          {isConfirmOpen && (
            <ConfirmBox
              title={`Delete ${checklist.title}?`}
              msg="Deleting a checklist is permanent and there is no way to get it back."
              confirmLabel="Delete checklist"
              onConfirm={onRemove}
              onCancel={() => setIsConfirmOpen(false)}
            />
          )}
        </div>
      </header>

      <div className="checklist-progress">
        <span className="checklist-percent">{percent}%</span>
        <div className="checklist-bar" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label={`${checklist.title} progress`}>
          <div className={'checklist-bar-fill' + (percent === 100 ? ' complete' : '')} style={{ width: percent + '%' }} />
        </div>
      </div>

      <ul className="checklist-todos">
        {todos.map(todo => (
          <li key={todo.id} className={'checklist-todo' + (todo.isDone ? ' done' : '')}>
            <label>
              <input type="checkbox" checked={!!todo.isDone} onChange={() => onToggleTodo(todo.id)} />
              <span>{todo.title}</span>
            </label>
            <button className="btn btn-icon btn-todo-delete" onClick={() => onRemoveTodo(todo.id)} title="Delete item" aria-label={`Delete ${todo.title}`}>
              <IconTrash />
            </button>
          </li>
        ))}
      </ul>

      <AddItemForm
        openLabel="Add an item"
        placeholder="Add an item"
        submitLabel="Add"
        onAdd={onAddTodo}
        className="add-todo-form"
      />
    </section>
  )
}
