import { httpService } from '../http.service'
import {
    getEmptyBoard, getEmptyGroup, getEmptyTask, getBoardColors, getDefaultLabels,
    getBoardWithGroup, getBoardWithoutGroup, getBoardAfterGroupMove,
    getBoardWithTask, getBoardWithoutTask, getBoardAfterTaskMove,
} from './board.util'

// Board service for the real backend (docs/API.md).
// It has the same functions as board.service.local.js, so the actions do not change.
// Group and task changes are saved by sending the whole board (PUT /board/:id).
export const boardService = {
    query,
    getById,
    save,
    remove,
    getEmptyBoard,
    getEmptyGroup,
    getEmptyTask,
    getBoardColors,
    getDefaultLabels,
    saveGroup,
    removeGroup,
    moveGroup,
    saveTask,
    removeTask,
    moveTask,
    addTask,
    getBoardWithGroup,
    getBoardWithoutGroup,
    getBoardAfterGroupMove,
    getBoardWithTask,
    getBoardWithoutTask,
    getBoardAfterTaskMove,
}

// Board writes run one after the other (same reason as in the local service)
var gWriteQueue = Promise.resolve()

// Returns small boards for the board list: { _id, title, isStarred, style, createdBy, members }
function query() {
    return httpService.get('board')
}

function getById(boardId) {
    return httpService.get(`board/${boardId}`)
}

function remove(boardId) {
    return _enqueue(() => httpService.delete(`board/${boardId}`))
}

// A new board (no _id) is created. For an existing board, board can hold only
// the fields that changed, e.g. { _id, title }: they are merged into the saved board.
function save(board) {
    if (!board._id) return _enqueue(() => httpService.post('board', board))
    return _updateSavedBoard(board._id, savedBoard => ({ ...savedBoard, ...board }))
}

// Groups

function saveGroup(boardId, group) {
    return _updateSavedBoard(boardId, board => getBoardWithGroup(board, group))
}

function removeGroup(boardId, groupId) {
    return _updateSavedBoard(boardId, board => getBoardWithoutGroup(board, groupId))
}

function moveGroup(boardId, move) {
    return _updateSavedBoard(boardId, board => getBoardAfterGroupMove(board, move))
}

// Tasks

function saveTask(boardId, groupId, task) {
    return _updateSavedBoard(boardId, board => getBoardWithTask(board, groupId, task))
}

function removeTask(boardId, groupId, taskId) {
    return _updateSavedBoard(boardId, board => getBoardWithoutTask(board, groupId, taskId))
}

function moveTask(boardId, move) {
    return _updateSavedBoard(boardId, board => getBoardAfterTaskMove(board, move))
}

function addTask(boardId, groupId, title) {
    return saveTask(boardId, groupId, { title })
}

// Private functions

// Reads the board from the server, applies the change and saves the whole board
function _updateSavedBoard(boardId, getUpdatedBoard) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        return httpService.put(`board/${boardId}`, getUpdatedBoard(board))
    })
}

// Runs writeFunc after all earlier writes are done
function _enqueue(writeFunc) {
    var promise = gWriteQueue.then(writeFunc)
    gWriteQueue = promise.catch(() => { })
    return promise
}
