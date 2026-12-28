import { useRef, useState } from 'react'
import { ColorPicker } from './ColorPicker'
import { ConfirmBox } from './ConfirmBox'
import { IconClose, IconTrash } from './Icons'
import { usePopoverClose } from '../customHooks/usePopoverClose'
import { boardService } from '../services/board/board.service.local'

// Board menu (opened from the board header): change background, delete board
export function BoardMenu({ board, onChangeColor, onRemoveBoard, onClose }) {
  var [isConfirmOpen, setIsConfirmOpen] = useState(false)
  var [isDeleting, setIsDeleting] = useState(false)
  var menuRef = useRef(null)

  usePopoverClose(menuRef, onClose)

  async function onConfirmDelete() {
    setIsDeleting(true)
    var isRemoved = await onRemoveBoard()
    // If deleting failed, stay on the board and let the user try again
    if (!isRemoved) setIsDeleting(false)
  }

  var groupCount = board.groups.length
  var taskCount = board.groups.reduce((sum, group) => sum + group.tasks.length, 0)

  return (
    <div className="board-menu popover" ref={menuRef} role="dialog" aria-label="Board menu">
      <header className="popover-header">
        <h3>Menu</h3>
        <button className="btn btn-icon" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>

      <p className="popover-label">Background</p>
      <ColorPicker
        colors={boardService.getBoardColors()}
        selectedColor={board.style?.backgroundColor}
        onSelect={onChangeColor}
      />

      <hr />

      <button className="btn btn-subtle btn-action btn-board-delete" onClick={() => setIsConfirmOpen(true)} disabled={isDeleting}>
        <IconTrash /> {isDeleting ? 'Deleting...' : 'Delete board'}
      </button>

      {isConfirmOpen && !isDeleting && (
        <ConfirmBox
          title="Delete board?"
          msg={`"${board.title}" with ${groupCount} list${groupCount === 1 ? '' : 's'} and ${taskCount} card${taskCount === 1 ? '' : 's'} will be deleted. This cannot be undone.`}
          confirmLabel="Delete board"
          onConfirm={onConfirmDelete}
          onCancel={() => setIsConfirmOpen(false)}
        />
      )}
    </div>
  )
}
