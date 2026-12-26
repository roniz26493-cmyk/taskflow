import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useParams, Link } from 'react-router-dom'

import {
  loadBoard, updateBoard,
  saveGroup, removeGroup,
  saveTask, removeTask,
} from '../store/actions/board.actions'
import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'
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
      // Send only the changed field, so a pending group/task change is not overwritten
      await updateBoard({ _id: board._id, isStarred: !board.isStarred })
    } catch (err) {
      showErrorMsg('Cannot update board')
    }
  }

  // Groups

  async function onAddGroup(title) {
    try {
      await saveGroup(boardId, { title })
    } catch (err) {
      showErrorMsg('Cannot add list')
    }
  }

  async function onUpdateGroup(group) {
    try {
      await saveGroup(boardId, group)
    } catch (err) {
      showErrorMsg('Cannot update list')
    }
  }

  async function onRemoveGroup(groupId) {
    try {
      await removeGroup(boardId, groupId)
      showSuccessMsg('List deleted')
    } catch (err) {
      showErrorMsg('Cannot delete list')
    }
  }

  // Tasks

  async function onAddTask(groupId, title) {
    try {
      await saveTask(boardId, groupId, { title })
    } catch (err) {
      showErrorMsg('Cannot add card')
    }
  }

  async function onUpdateTask(groupId, task) {
    try {
      await saveTask(boardId, groupId, task)
    } catch (err) {
      showErrorMsg('Cannot update card')
    }
  }

  async function onRemoveTask(groupId, taskId) {
    try {
      await removeTask(boardId, groupId, taskId)
      showSuccessMsg('Card deleted')
    } catch (err) {
      showErrorMsg('Cannot delete card')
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
      <GroupList
        groups={board.groups}
        labels={board.labels}
        members={board.members}
        onAddGroup={onAddGroup}
        onUpdateGroup={onUpdateGroup}
        onRemoveGroup={onRemoveGroup}
        onAddTask={onAddTask}
        onUpdateTask={onUpdateTask}
        onRemoveTask={onRemoveTask}
      />
    </section>
  )
}
