import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'

import { loadBoards, createBoard } from '../store/actions/board.actions'
import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'
import { BoardCreate } from '../cmps/BoardCreate'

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

  var starredBoards = boards.filter(board => board.isStarred)

  return (
    <section className="board-index">
      {starredBoards.length > 0 && (
        <>
          <h2>★ Starred boards</h2>
          <ul className="board-list">
            {starredBoards.map(board => (
              <li key={board._id}><BoardTile board={board} /></li>
            ))}
          </ul>
        </>
      )}

      <h2>Your boards</h2>
      {!isLoading && !boards.length && (
        <p className="board-index-empty">You don&apos;t have any boards yet. Create your first board to get started.</p>
      )}
      <ul className="board-list">
        {boards.map(board => (
          <li key={board._id}><BoardTile board={board} /></li>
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
  )
}

function BoardTile({ board }) {
  return (
    <Link
      to={`/board/${board._id}`}
      className="board-tile"
      style={{ backgroundColor: board.style?.backgroundColor }}
    >
      <span className="board-tile-title">{board.title}</span>
      {board.isStarred && <span className="board-tile-star" title="Starred">★</span>}
    </Link>
  )
}
