import { useRef, useState } from 'react'
import { ColorPicker } from './ColorPicker'
import { IconClose } from './Icons'
import { usePopoverClose } from '../customHooks/usePopoverClose'
import { boardService } from '../services/board/board.service.local'

// Trello-like "Create board" popup: preview, background color and title
export function BoardCreate({ onCreate, onClose, isCreating }) {
  var colors = boardService.getBoardColors()
  var [title, setTitle] = useState('')
  var [backgroundColor, setBackgroundColor] = useState(colors[0])
  var popoverRef = useRef(null)

  usePopoverClose(popoverRef, onClose)

  function onSubmit(ev) {
    ev.preventDefault()
    var cleanTitle = title.trim()
    if (!cleanTitle || isCreating) return
    onCreate({ title: cleanTitle, backgroundColor })
  }

  return (
    <form className="board-create popover" ref={popoverRef} onSubmit={onSubmit} role="dialog" aria-label="Create board">
      <header className="popover-header">
        <h3>Create board</h3>
        <button className="btn btn-icon" type="button" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>

      {/* Small preview of the new board: three lists */}
      <div className="board-create-preview" style={{ backgroundColor }} aria-hidden="true">
        <svg viewBox="0 0 186 103" fill="none">
          <rect x="0" y="0" width="56" height="70" rx="4" fill="#ffffffb3" />
          <rect x="65" y="0" width="56" height="94" rx="4" fill="#ffffffb3" />
          <rect x="130" y="0" width="56" height="52" rx="4" fill="#ffffffb3" />
        </svg>
      </div>

      <p className="popover-label">Background</p>
      <ColorPicker colors={colors} selectedColor={backgroundColor} onSelect={setBackgroundColor} />

      <label className="popover-label" htmlFor="board-title">Board title *</label>
      <input
        id="board-title"
        className="input"
        type="text"
        autoFocus
        value={title}
        onChange={ev => setTitle(ev.target.value)}
        maxLength={200}
      />
      {!title.trim() && <p className="board-create-hint">Board title is required</p>}

      <button className="btn btn-primary btn-block" type="submit" disabled={!title.trim() || isCreating}>
        {isCreating ? 'Creating...' : 'Create'}
      </button>
    </form>
  )
}
