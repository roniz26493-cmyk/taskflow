import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useParams, Link } from 'react-router-dom'

import { loadBoard, updateBoard } from '../store/actions/board.actions'
import { showErrorMsg } from '../services/event-bus.service'
import { BoardHeader } from '../cmps/BoardHeader'
import { GroupList } from '../cmps/GroupList'

export function BoardDetails() {
  var { boardId } = useParams()
  var board = useSelector(storeState => storeState.boardModule.board)
  var [isNotFound, setIsNotFound] = useState(false)

  useEffect(() => {
    setIsNotFound(false)
    loadBoard(boardId).catch(() => {
      setIsNotFound(true)
      showErrorMsg('Cannot load board')
    })
  }, [boardId])

  async function onToggleStar() {
    try {
      await updateBoard({ ...board, isStarred: !board.isStarred })
    } catch (err) {
      showErrorMsg('Cannot update board')
    }
  }

  if (isNotFound) {
    return (
      <section className="board-details board-msg">
        <h2>Board not found</h2>
        <Link to="/board">Back to boards</Link>
      </section>
    )
  }

  // Don't show the previous board while the new one is loading
  if (!board || board._id !== boardId) {
    return <section className="board-details board-msg">Loading...</section>
  }

  return (
    <section className="board-details" style={{ backgroundColor: board.style?.backgroundColor }}>
      <BoardHeader board={board} onToggleStar={onToggleStar} />
      <GroupList groups={board.groups} labels={board.labels} members={board.members} />
    </section>
  )
}
