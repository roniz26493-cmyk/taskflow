import { storageService } from '../async-storage.service'
import boardsData from '../../data/board.json'
import { saveToStorage, loadFromStorage } from '../util.service'
import { isRemote } from '../env.service'
import {
    getEmptyBoard, getEmptyGroup, getEmptyTask, getBoardColors, getDefaultLabels,
    getBoardWithGroup, getBoardWithoutGroup, getBoardAfterGroupMove,
    getBoardWithTask, getBoardWithoutTask, getBoardAfterTaskMove,
} from './board.util'
const STORAGE_KEY = 'board'
// Version of the saved data. Bump it when saved boards need an upgrade
// (new fields). Version 2 added checklists, covers, attachments and dueComplete.
const DEMO_VERSION_KEY = 'boardDemoVersion'
const DEMO_VERSION = 2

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
    // Pure helpers: return a new board and never change the given one.
    // The store uses them to show a change right away, before it is saved.
    getBoardWithGroup,
    getBoardWithoutGroup,
    getBoardAfterGroupMove,
    getBoardWithTask,
    getBoardWithoutTask,
    getBoardAfterTaskMove,
}

// Seed the demo boards (or upgrade older saved data) before any query or getById.
// Not when the app uses the backend: then localStorage is not used for boards.
if (!isRemote) _createBoards()

// Board writes run one after the other. Without this, two quick changes
// (e.g. adding two cards fast) could both read the same board and the
// second save would overwrite the first one.
var gWriteQueue = Promise.resolve()

function query() {
    return storageService.query(STORAGE_KEY)
}

function getById(boardId) {
    return storageService.get(STORAGE_KEY, boardId)
}

function remove(boardId) {
    return _enqueue(() => storageService.remove(STORAGE_KEY, boardId))
}

function save(board) {
    return _enqueue(() => _save(board))
}

// Groups

// Adds the group if it has no id, otherwise updates it
function saveGroup(boardId, group) {
    return _updateSavedBoard(boardId, board => getBoardWithGroup(board, group))
}

function removeGroup(boardId, groupId) {
    return _updateSavedBoard(boardId, board => getBoardWithoutGroup(board, groupId))
}

// move: { groupId, toIndex }
function moveGroup(boardId, move) {
    return _updateSavedBoard(boardId, board => getBoardAfterGroupMove(board, move))
}

// Tasks

// Adds the task if it has no id, otherwise updates it
function saveTask(boardId, groupId, task) {
    return _updateSavedBoard(boardId, board => getBoardWithTask(board, groupId, task))
}

function removeTask(boardId, groupId, taskId) {
    return _updateSavedBoard(boardId, board => getBoardWithoutTask(board, groupId, taskId))
}

// move: { taskId, fromGroupId, toGroupId, toIndex }
function moveTask(boardId, move) {
    return _updateSavedBoard(boardId, board => getBoardAfterTaskMove(board, move))
}

// Kept for backward compatibility
function addTask(boardId, groupId, title) {
    return saveTask(boardId, groupId, { title })
}

// Private functions

// Reads the saved board, applies the change and saves it (one write at a time)
function _updateSavedBoard(boardId, getUpdatedBoard) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        return _save(getUpdatedBoard(board))
    })
}

async function _save(board) {
    var savedBoard
    if (board._id) {
        savedBoard = await storageService.put(STORAGE_KEY, board)
    } else {
        savedBoard = await storageService.post(STORAGE_KEY, board)
    }
    return savedBoard
}

// Runs writeFunc after all earlier writes are done
function _enqueue(writeFunc) {
    var promise = gWriteQueue.then(writeFunc)
    // Keep the queue going even if this write fails
    gWriteQueue = promise.catch(() => { })
    return promise
}

function _createBoards() {
    var boards = loadFromStorage(STORAGE_KEY)
    var savedVersion = loadFromStorage(DEMO_VERSION_KEY) || 0

    // Fresh browser (never seeded): save all the demo boards.
    // An empty list with a saved version means the user deleted every board - keep it empty.
    if (!boards || (!boards.length && !savedVersion)) {
        saveToStorage(STORAGE_KEY, boardsData)
        saveToStorage(DEMO_VERSION_KEY, DEMO_VERSION)
        return
    }

    if (savedVersion >= DEMO_VERSION) return

    // Saved data from an older version of the app.
    // Keep every existing board and task and only fill in missing fields.
    var newDemoBoards = []
    // Data saved before demo versions existed also gets the demo boards that are not there yet.
    // Later upgrades add no boards, so a demo board the user deleted does not come back.
    if (!savedVersion) {
        var existingIds = boards.map(board => board._id)
        var existingTitles = boards.map(board => board.title)
        // A demo board with the same title as a saved board is an older copy of it - skip it
        newDemoBoards = boardsData.filter(demoBoard =>
            !existingIds.includes(demoBoard._id) && !existingTitles.includes(demoBoard.title)
        )
    }
    var upgradedBoards = boards.map(_addMissingFields)
    saveToStorage(STORAGE_KEY, [...upgradedBoards, ...newDemoBoards])
    saveToStorage(DEMO_VERSION_KEY, DEMO_VERSION)
}

// Adds default values only for fields the saved board does not have
function _addMissingFields(board) {
    var fullBoard = { ...getEmptyBoard(), ...board }
    fullBoard.groups = fullBoard.groups.map(group => {
        var tasks = (group.tasks || []).map(task => ({ ...getEmptyTask(), ...task }))
        return { ...getEmptyGroup(), ...group, tasks }
    })
    return fullBoard
}
