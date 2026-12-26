import { useRef, useState } from 'react'
import { TaskList } from './TaskList'
import { AddItemForm } from './AddItemForm'
import { ConfirmBox } from './ConfirmBox'
import { IconTrash } from './Icons'

export function GroupPreview({ group, labels, members, dragHandleProps, isDragging, onUpdateGroup, onRemoveGroup, onAddTask, onUpdateTask, onRemoveTask }) {
  var [isEditingTitle, setIsEditingTitle] = useState(false)
  var [titleDraft, setTitleDraft] = useState(group.title)
  var [isConfirmOpen, setIsConfirmOpen] = useState(false)
  // Set when the user presses Escape, so the blur that follows does not save
  var isCancelRef = useRef(false)

  function onStartEditTitle() {
    isCancelRef.current = false
    setTitleDraft(group.title)
    setIsEditingTitle(true)
  }

  function onSaveTitle() {
    setIsEditingTitle(false)
    if (isCancelRef.current) return
    var cleanTitle = titleDraft.trim()
    if (cleanTitle && cleanTitle !== group.title) onUpdateGroup({ id: group.id, title: cleanTitle })
  }

  function onTitleKeyDown(ev) {
    if (ev.key === 'Enter') ev.target.blur()
    if (ev.key === 'Escape') {
      isCancelRef.current = true
      ev.target.blur()
    }
  }

  function getConfirmMsg() {
    var count = group.tasks.length
    if (!count) return 'This list will be deleted.'
    return `This list and its ${count} card${count === 1 ? '' : 's'} will be deleted. This cannot be undone.`
  }

  return (
    <section className={'group-preview' + (isDragging ? ' is-dragging' : '')}>
      {/* The header is the handle for dragging the whole list */}
      <header className="group-header" {...dragHandleProps}>
        {isEditingTitle ? (
          <input
            className="group-title-input"
            autoFocus
            value={titleDraft}
            onChange={ev => setTitleDraft(ev.target.value)}
            onBlur={onSaveTitle}
            onKeyDown={onTitleKeyDown}
            aria-label="List title"
          />
        ) : (
          <h2 className="group-title" onClick={onStartEditTitle}>
            {group.title}
          </h2>
        )}
        <span className="group-count" title="Cards">{group.tasks.length}</span>
        <button
          className="btn btn-icon btn-group-delete"
          onClick={() => setIsConfirmOpen(true)}
          title="Delete list"
          aria-label="Delete list"
        >
          <IconTrash />
        </button>

        {isConfirmOpen && (
          <ConfirmBox
            title="Delete list?"
            msg={getConfirmMsg()}
            onConfirm={() => {
              setIsConfirmOpen(false)
              onRemoveGroup(group.id)
            }}
            onCancel={() => setIsConfirmOpen(false)}
          />
        )}
      </header>

      <TaskList
        tasks={group.tasks}
        groupId={group.id}
        labels={labels}
        members={members}
        onUpdateTask={onUpdateTask}
        onRemoveTask={onRemoveTask}
      />

      <AddItemForm
        openLabel="Add a card"
        placeholder="Enter a title for this card..."
        submitLabel="Add card"
        onAdd={title => onAddTask(group.id, title)}
        isMultiline={true}
        className="add-task-form"
      />
    </section>
  )
}
