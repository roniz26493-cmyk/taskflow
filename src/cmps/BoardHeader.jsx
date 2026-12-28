import { useRef, useState } from 'react'
import { MemberAvatar } from './MemberAvatar'
import { BoardMenu } from './BoardMenu'
import { BoardFilter } from './BoardFilter'
import { BoardShare } from './BoardShare'
import { IconStar, IconMore, IconFilter, IconUser } from './Icons'
import { isFilterActive } from '../services/board/board.util'

export function BoardHeader({ board, filterBy, onSetFilter, onToggleStar, onRenameBoard, onChangeColor, onRemoveBoard, onUpdateMembers }) {
  var members = board.members || []
  var [isEditingTitle, setIsEditingTitle] = useState(false)
  var [titleDraft, setTitleDraft] = useState(board.title)
  // Which popover is open: 'filter' | 'share' | 'menu' | null
  var [openPopover, setOpenPopover] = useState(null)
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

  // Props for a button that opens and closes a popover.
  // A click on the button while its popover is open closes it (and does not reopen it).
  function getToggleProps(name) {
    var isOpen = openPopover === name
    return {
      onMouseDown: ev => { if (isOpen) ev.stopPropagation() },
      onClick: () => setOpenPopover(isOpen ? null : name),
      'aria-expanded': isOpen,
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
        className={'btn btn-icon btn-board-header btn-star' + (board.isStarred ? ' starred' : '')}
        onClick={onToggleStar}
        title={board.isStarred ? 'Unstar board' : 'Star board'}
        aria-label={board.isStarred ? 'Unstar board' : 'Star board'}
      >
        <IconStar isFilled={board.isStarred} />
      </button>

      <div className="board-header-actions">
        <div className="popover-wrapper">
          <button
            className={'btn btn-board-header btn-filter' + (isFilterActive(filterBy) ? ' active' : '')}
            title="Filter cards"
            aria-label="Filter cards"
            {...getToggleProps('filter')}
          >
            <IconFilter /> <span className="btn-text">Filter</span>
          </button>
          {openPopover === 'filter' && (
            <BoardFilter board={board} filterBy={filterBy} onSetFilter={onSetFilter} onClose={() => setOpenPopover(null)} />
          )}
        </div>

        <ul className="board-members">
          {members.map(member => (
            <li key={member._id}>
              <MemberAvatar member={member} />
            </li>
          ))}
        </ul>

        <div className="popover-wrapper">
          <button className="btn btn-primary btn-share" title="Share board" aria-label="Share board" {...getToggleProps('share')}>
            <IconUser /> <span className="btn-text">Share</span>
          </button>
          {openPopover === 'share' && (
            <BoardShare board={board} onUpdateMembers={onUpdateMembers} onClose={() => setOpenPopover(null)} />
          )}
        </div>

        <div className="popover-wrapper">
          <button
            className="btn btn-icon btn-board-header btn-board-menu"
            title="Board menu"
            aria-label="Board menu"
            {...getToggleProps('menu')}
          >
            <IconMore />
          </button>
          {openPopover === 'menu' && (
            <BoardMenu
              board={board}
              onChangeColor={onChangeColor}
              onRemoveBoard={onRemoveBoard}
              onClose={() => setOpenPopover(null)}
            />
          )}
        </div>
      </div>
    </header>
  )
}
