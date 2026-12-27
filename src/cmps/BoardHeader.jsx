import { useRef, useState } from 'react'
import { MemberAvatar } from './MemberAvatar'
import { BoardMenu } from './BoardMenu'

export function BoardHeader({ board, onToggleStar, onRenameBoard, onChangeColor, onRemoveBoard }) {
  var members = board.members || []
  var [isEditingTitle, setIsEditingTitle] = useState(false)
  var [titleDraft, setTitleDraft] = useState(board.title)
  var [isMenuOpen, setIsMenuOpen] = useState(false)
  // Set when the user presses Escape, so the blur that follows does not save
  var isCancelRef = useRef(false)

  function onStartEditTitle() {
    isCancelRef.current = false
    setTitleDraft(board.title)
    setIsEditingTitle(true)
  }

  function onSaveTitle() {
    setIsEditingTitle(false)
    if (isCancelRef.current) return
    var cleanTitle = titleDraft.trim()
    if (cleanTitle && cleanTitle !== board.title) onRenameBoard(cleanTitle)
  }

  function onTitleKeyDown(ev) {
    if (ev.key === 'Enter') ev.target.blur()
    if (ev.key === 'Escape') {
      isCancelRef.current = true
      ev.target.blur()
    }
  }

  return (
    <header className="board-header">
      {isEditingTitle ? (
        <input
          className="board-title-input"
          autoFocus
          value={titleDraft}
          onChange={ev => setTitleDraft(ev.target.value)}
          onBlur={onSaveTitle}
          onKeyDown={onTitleKeyDown}
          // Grow with the text, like Trello
          size={Math.max(titleDraft.length, 4)}
          aria-label="Board title"
        />
      ) : (
        <h1 className="board-title" onClick={onStartEditTitle} title="Click to rename">
          {board.title}
        </h1>
      )}
      <button
        className={'btn-star' + (board.isStarred ? ' starred' : '')}
        onClick={onToggleStar}
        title={board.isStarred ? 'Unstar board' : 'Star board'}
        aria-label={board.isStarred ? 'Unstar board' : 'Star board'}
      >
        {board.isStarred ? '★' : '☆'}
      </button>

      <ul className="board-members">
        {members.map(member => (
          <li key={member._id}>
            <MemberAvatar member={member} />
          </li>
        ))}
      </ul>

      <div className="board-menu-wrapper">
        <button
          className="btn-board-menu"
          onClick={() => setIsMenuOpen(true)}
          title="Board menu"
          aria-label="Board menu"
          aria-expanded={isMenuOpen}
        >
          •••
        </button>
        {isMenuOpen && (
          <BoardMenu
            board={board}
            onChangeColor={onChangeColor}
            onRemoveBoard={onRemoveBoard}
            onClose={() => setIsMenuOpen(false)}
          />
        )}
      </div>
    </header>
  )
}
