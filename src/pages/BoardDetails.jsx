import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useParams, useNavigate, Link, Outlet } from 'react-router-dom'
import { DragDropContext } from '@hello-pangea/dnd'

import {
  loadBoard, updateBoard, removeBoard,
  saveGroup, removeGroup,
  saveTask, removeTask,
  moveGroup, moveTask,
} from '../store/actions/board.actions'
import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'
import { BoardHeader } from '../cmps/BoardHeader'
import { GroupList } from '../cmps/GroupList'
import { getEmptyFilter } from '../services/board/board.util'

export function BoardDetails() {
  var { boardId } = useParams()
  var board = useSelector(storeState => storeState.boardModule.board)
  var [isNotFound, setIsNotFound] = useState(false)
  // Board filter (keyword, members, labels, due date). Not saved.
  var [filterBy, setFilterBy] = useState(getEmptyFilter())
  var navigate = useNavigate()

  useEffect(() => {
    setIsNotFound(false)
    setFilterBy(getEmptyFilter())
    loadBoard(boardId).catch(() => {
      setIsNotFound(true)
      showErrorMsg('Cannot load board')
    })
  }, [boardId])

  var boardTitle = board ? board.title : ''
  useEffect(() => {
    if (boardTitle) document.title = `${boardTitle} | TaskFlow`
    return () => { document.title = 'TaskFlow' }
  }, [boardTitle])

  async function onToggleStar() {
    try {
      // Send only the changed field, so a pending group/task change is not overwritten
      await updateBoard({ _id: board._id, isStarred: !board.isStarred })
    } catch (err) {
      showErrorMsg('Cannot update board')
    }
  }

  async function onRenameBoard(title) {
    try {
      await updateBoard({ _id: board._id, title })
    } catch (err) {
      showErrorMsg('Cannot rename board')
    }
  }

  async function onChangeBoardColor(backgroundColor) {
    try {
      await updateBoard({ _id: board._id, style: { ...board.style, backgroundColor } })
    } catch (err) {
      showErrorMsg('Cannot change background')
    }
  }

  async function onUpdateMembers(members) {
    try {
      await updateBoard({ _id: board._id, members })
    } catch (err) {
      showErrorMsg('Cannot update board members')
    }
  }

  // Returns true when the board was deleted.
  // We wait for the delete to finish before leaving, so the board list never shows it again.
  async function onRemoveBoard() {
    var title = board.title
    try {
      await removeBoard(board._id)
      navigate('/board')
      showSuccessMsg(`Board "${title}" deleted`)
      return true
    } catch (err) {
      showErrorMsg('Cannot delete board')
      return false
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

  // Drag and drop

  async function onDragEnd(result) {
    var { source, destination, draggableId, type } = result
    // Dropped outside a list, or in the same place
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    try {
      if (type === 'group') {
        await moveGroup(boardId, { groupId: draggableId, toIndex: destination.index })
      } else {
        await moveTask(boardId, {
          taskId: draggableId,
          fromGroupId: source.droppableId,
          toGroupId: destination.droppableId,
          toIndex: destination.index,
        })
      }
    } catch (err) {
      showErrorMsg('Cannot move, please try again')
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
      <BoardHeader
        board={board}
        filterBy={filterBy}
        onSetFilter={setFilterBy}
        onUpdateMembers={onUpdateMembers}
        onToggleStar={onToggleStar}
        onRenameBoard={onRenameBoard}
        onChangeColor={onChangeBoardColor}
        onRemoveBoard={onRemoveBoard}
      />
      <DragDropContext onDragEnd={onDragEnd}>
        <GroupList
          groups={board.groups}
          labels={board.labels}
          members={board.members}
          filterBy={filterBy}
          onAddGroup={onAddGroup}
          onUpdateGroup={onUpdateGroup}
          onRemoveGroup={onRemoveGroup}
          onAddTask={onAddTask}
          onUpdateTask={onUpdateTask}
          onRemoveTask={onRemoveTask}
        />
      </DragDropContext>

      {/* Task details modal (nested route) */}
      <Outlet context={{ onUpdateTask, onRemoveTask }} />
    </section>
  )
}
