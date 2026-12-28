import { boardService } from '../../services/board'
import { store } from '../store'
import { isRemote } from '../../services/env.service'
import { userService } from '../../services/user'
import { ADD_BOARD, REMOVE_BOARD, SET_BOARDS, SET_BOARD, UPDATE_BOARD } from '../reducers/board.reducer'

export async function loadBoards() {
    try {
        const boards = await boardService.query()
        store.dispatch(getCmdSetBoards(boards))
    } catch (err) {
        console.log('Cannot load boards', err)
        throw err
    }
}

export async function loadBoard(boardId) {
    try {
        const board = await boardService.getById(boardId)
        store.dispatch(getCmdSetBoard(board))
        return board
    } catch (err) {
        console.log('Cannot load board', err)
        throw err
    }
}

export async function removeBoard(boardId) {
    try {
        await boardService.remove(boardId)
        store.dispatch(getCmdRemoveBoard(boardId))
    } catch (err) {
        console.log('Cannot remove board', err)
        throw err
    }
}

// Builds a new board from the create-board form and saves it.
// Returns the saved board (with its new _id) so the page can navigate to it.
export function createBoard({ title, backgroundColor }) {
    var board = {
        ...boardService.getEmptyBoard(),
        title,
        style: { backgroundColor },
        labels: boardService.getDefaultLabels(),
    }
    // The logged-in user (if any) creates the board and is its first member
    var user = store.getState().userModule.user
    if (user) {
        var member = { _id: user._id, fullname: user.fullname, imgUrl: user.imgUrl || '' }
        board.createdBy = member
        board.members = [member]
    }
    return addBoard(board)
}

export async function addBoard(board) {
    try {
        const savedBoard = await boardService.save(board)
        store.dispatch(getCmdAddBoard(savedBoard))
        return savedBoard
    } catch (err) {
        console.log('Cannot add board', err)
        throw err
    }
}

// board can hold only the fields that changed, e.g. { _id, title }.
// The change shows right away; storage merges it into the saved board.
export function updateBoard(board) {
    // On the board list (no open board), show the change in the list right away too
    var state = store.getState().boardModule
    var listBoard = state.boards.find(currBoard => currBoard._id === board._id)
    if (listBoard && (!state.board || state.board._id !== board._id)) {
        store.dispatch(getCmdUpdateBoard({ ...listBoard, ...board }))
    }
    return _runBoardWrite(
        board._id,
        () => boardService.save(board),
        currBoard => ({ ...currBoard, ...board })
    ).catch(err => {
        // The list showed the change before it was saved: reload the real list
        if (listBoard) loadBoards().catch(() => { })
        throw err
    })
}

// Groups and tasks
//
// Updates, deletes and moves are shown on the screen right away (optimistic update),
// then saved. Adding waits for the save, because the service creates the new id.

// Adds a new group (no id) or updates an existing one
export function saveGroup(boardId, group) {
    var getOptimisticBoard = group.id ? board => boardService.getBoardWithGroup(board, group) : null
    return _runBoardWrite(boardId, () => boardService.saveGroup(boardId, group), getOptimisticBoard)
}

export function removeGroup(boardId, groupId) {
    return _runBoardWrite(
        boardId,
        () => boardService.removeGroup(boardId, groupId),
        board => boardService.getBoardWithoutGroup(board, groupId)
    )
}

// move: { groupId, toIndex }
export function moveGroup(boardId, move) {
    return _runBoardWrite(
        boardId,
        () => boardService.moveGroup(boardId, move),
        board => boardService.getBoardAfterGroupMove(board, move)
    )
}

// Adds a new task (no id) or updates an existing one
export function saveTask(boardId, groupId, task) {
    var getOptimisticBoard = task.id ? board => boardService.getBoardWithTask(board, groupId, task) : null
    return _runBoardWrite(boardId, () => boardService.saveTask(boardId, groupId, task), getOptimisticBoard)
}

export function removeTask(boardId, groupId, taskId) {
    return _runBoardWrite(
        boardId,
        () => boardService.removeTask(boardId, groupId, taskId),
        board => boardService.getBoardWithoutTask(board, groupId, taskId)
    )
}

// move: { taskId, fromGroupId, toGroupId, toIndex }
export function moveTask(boardId, move) {
    return _runBoardWrite(
        boardId,
        () => boardService.moveTask(boardId, move),
        board => boardService.getBoardAfterTaskMove(board, move)
    )
}

export function addTask(boardId, groupId, title) {
    return saveTask(boardId, groupId, { title })
}

// Number of board saves still running.
// Saves run in order, so only the result of the last one is fully up to date.
var gPendingWrites = 0

// Leaving or reloading the page while a save is still running would lose that change,
// so the browser asks "Leave site? Changes may not be saved" in that short window.
window.addEventListener('beforeunload', ev => {
    if (!gPendingWrites) return
    // With the backend, a logged-out user (e.g. the login expired) cannot save anyway:
    // go to the login page without asking
    if (isRemote && !userService.getLoggedinUser()) return
    ev.preventDefault()
    ev.returnValue = ''
})

async function _runBoardWrite(boardId, serviceWrite, getOptimisticBoard) {
    var currBoard = store.getState().boardModule.board
    if (getOptimisticBoard && currBoard && currBoard._id === boardId) {
        store.dispatch(getCmdUpdateBoard(getOptimisticBoard(currBoard)))
    }

    gPendingWrites++
    try {
        var savedBoard = await serviceWrite()
        gPendingWrites--
        if (!gPendingWrites) store.dispatch(getCmdUpdateBoard(savedBoard))
        return savedBoard
    } catch (err) {
        gPendingWrites--
        console.log('Cannot save board change', err)
        // Show what is really saved again
        loadBoard(boardId).catch(() => { })
        throw err
    }
}

// Command Creators:
function getCmdSetBoards(boards) {
    return { type: SET_BOARDS, boards }
}
function getCmdSetBoard(board) {
    return { type: SET_BOARD, board }
}
function getCmdRemoveBoard(boardId) {
    return { type: REMOVE_BOARD, boardId }
}
function getCmdAddBoard(board) {
    return { type: ADD_BOARD, board }
}
function getCmdUpdateBoard(board) {
    return { type: UPDATE_BOARD, board }
}
