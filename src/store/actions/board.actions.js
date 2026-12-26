import { boardService } from '../../services/board/board.service.local'
import { store } from '../store'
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

export async function updateBoard(board) {
    try {
        const savedBoard = await boardService.save(board)
        store.dispatch(getCmdUpdateBoard(savedBoard))
        return savedBoard
    } catch (err) {
        console.log('Cannot save board', err)
        throw err
    }
}

// Groups

// Adds a new group (no id) or updates an existing one
export async function saveGroup(boardId, group) {
    try {
        var savedBoard = await boardService.saveGroup(boardId, group)
        store.dispatch(getCmdUpdateBoard(savedBoard))
        return savedBoard
    } catch (err) {
        console.log('Cannot save group', err)
        throw err
    }
}

export async function removeGroup(boardId, groupId) {
    try {
        var savedBoard = await boardService.removeGroup(boardId, groupId)
        store.dispatch(getCmdUpdateBoard(savedBoard))
        return savedBoard
    } catch (err) {
        console.log('Cannot remove group', err)
        throw err
    }
}

// Tasks

// Adds a new task (no id) or updates an existing one
export async function saveTask(boardId, groupId, task) {
    try {
        var savedBoard = await boardService.saveTask(boardId, groupId, task)
        store.dispatch(getCmdUpdateBoard(savedBoard))
        return savedBoard
    } catch (err) {
        console.log('Cannot save task', err)
        throw err
    }
}

export async function removeTask(boardId, groupId, taskId) {
    try {
        var savedBoard = await boardService.removeTask(boardId, groupId, taskId)
        store.dispatch(getCmdUpdateBoard(savedBoard))
        return savedBoard
    } catch (err) {
        console.log('Cannot remove task', err)
        throw err
    }
}

export function addTask(boardId, groupId, title) {
    return saveTask(boardId, groupId, { title })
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
