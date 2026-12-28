import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'

import { loadBoards, createBoard, updateBoard } from '../store/actions/board.actions'
import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'
import { BoardCreate } from '../cmps/BoardCreate'
import { IconStar, IconUser } from '../cmps/Icons'

export function BoardIndex() {
  var boards = useSelector(storeState => storeState.boardModule.boards)
  var [isLoading, setIsLoading] = useState(true)
  var [isCreateOpen, setIsCreateOpen] = useState(false)
  var [isCreating, setIsCreating] = useState(false)
  var navigate = useNavigate()

  useEffect(() => {
    loadBoards()
      .catch(() => showErrorMsg('Cannot load boards'))
      .finally(() => setIsLoading(false))
  }, [])

  async function onCreateBoard({ title, backgroundColor }) {
    setIsCreating(true)
    try {
      var savedBoard = await createBoard({ title, backgroundColor })
      showSuccessMsg(`Board "${savedBoard.title}" created`)
      // Open the new board right away, like Trello
      navigate(`/board/${savedBoard._id}`)
    } catch (err) {
      showErrorMsg('Cannot create board')
      setIsCreating(false)
    }
  }

  async function onToggleStar(board) {
    try {
      await updateBoard({ _id: board._id, isStarred: !board.isStarred })
    } catch (err) {
      showErrorMsg('Cannot update board')
    }
  }

  var starredBoards = boards.filter(board => board.isStarred)

  return (
    <section className="board-index">
      {starredBoards.length > 0 && (
        <section className="board-section">
          <h2><IconStar size={20} /> Starred boards</h2>
          <ul className="board-list">
            {starredBoards.map(board => (
              <li key={board._id}><BoardTile board={board} onToggleStar={onToggleStar} /></li>
            ))}
          </ul>
        </section>
      )}

      <section className="board-section">
        <h2><IconUser size={20} /> Your boards</h2>
        {!isLoading && !boards.length && (
          <p className="board-index-empty">You don&apos;t have any boards yet. Create your first board to get started.</p>
        )}
        <ul className="board-list">
          {boards.map(board => (
            <li key={board._id}><BoardTile board={board} onToggleStar={onToggleStar} /></li>
          ))}

          <li className="board-create-item">
            <button className="board-tile board-tile-create" onClick={() => setIsCreateOpen(true)} aria-expanded={isCreateOpen}>
              Create new board
            </button>
            {isCreateOpen && (
              <BoardCreate
                onCreate={onCreateBoard}
                onClose={() => setIsCreateOpen(false)}
                isCreating={isCreating}
              />
            )}
          </li>
        </ul>
      </section>
    </section>
  )
}

function BoardTile({ board, onToggleStar }) {
  function onStarClick(ev) {
    // The star is inside the link: don't open the board
    ev.preventDefault()
    onToggleStar(board)
  }

  return (
    <Link
      to={`/board/${board._id}`}
      className={'board-tile' + (board.isStarred ? ' starred' : '')}
      style={{ backgroundColor: board.style?.backgroundColor }}
    >
      <span className="board-tile-title">{board.title}</span>
      <button
        className="board-tile-star"
        onClick={onStarClick}
        title={board.isStarred ? 'Unstar board' : 'Star board'}
        aria-label={board.isStarred ? `Unstar ${board.title}` : `Star ${board.title}`}
      >
        <IconStar isFilled={board.isStarred} />
      </button>
    </Link>
  )
}
