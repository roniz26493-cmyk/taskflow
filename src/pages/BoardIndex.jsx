import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import { loadBoards } from '../store/actions/board.actions'
import { showErrorMsg } from '../services/event-bus.service'

export function BoardIndex() {
  var boards = useSelector(storeState => storeState.boardModule.boards)
  var [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadBoards()
      .catch(() => showErrorMsg('Cannot load boards'))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <section className="board-index">
      <h2>Your boards</h2>
      {!isLoading && !boards.length && <p className="board-index-empty">No boards yet.</p>}
      <ul className="board-list">
        {boards.map(board => (
          <li key={board._id}>
            <Link
              to={`/board/${board._id}`}
              className="board-tile"
              style={{ backgroundColor: board.style?.backgroundColor }}
            >
              <span className="board-tile-title">{board.title}</span>
              {board.isStarred && <span className="board-tile-star" title="Starred">★</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
