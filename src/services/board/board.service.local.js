import { storageService } from '../async-storage.service'
import boardsData from '../../data/board.json'
import { makeId, saveToStorage, loadFromStorage } from '../util.service'
const STORAGE_KEY = 'board'
// Version of the saved data. Bump it when saved boards need an upgrade
// (new fields). Version 2 added checklists, covers, attachments and dueComplete.
const DEMO_VERSION_KEY = 'boardDemoVersion'
const DEMO_VERSION = 2

// Background colors a user can pick for a board (Trello-like palette)
const BOARD_COLORS = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91', '#4bbf6b', '#00aecc', '#838c91']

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

// Seed the demo boards (or upgrade older saved data) before any query or getById
_createBoards()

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

function getEmptyBoard() {
    return {
        title: '',
        isStarred: false,
        createdAt: Date.now(),
        style: { backgroundColor: '#0079bf' },
        labels: [],
        members: [],
        groups: [],
        activities: [],
    }
}

function getBoardColors() {
    return [...BOARD_COLORS]
}

// Labels every new board starts with, so cards can be labeled right away
function getDefaultLabels() {
    return [
        { id: makeId(), title: 'Feature', color: '#61bd4f' },
        { id: makeId(), title: 'Design', color: '#ff9f1a' },
        { id: makeId(), title: 'Frontend', color: '#0079bf' },
        { id: makeId(), title: 'Backend', color: '#c377e0' },
        { id: makeId(), title: 'Bug', color: '#eb5a46' },
        { id: makeId(), title: 'Research', color: '#00c2e0' },
    ]
}

function getEmptyGroup() {
    return { id: '', title: '', tasks: [] }
}

function getEmptyTask() {
    return {
        id: '',
        title: '',
        description: '',
        dueDate: '',
        dueComplete: false,
        labelIds: [],
        memberIds: [],
        checklists: [],
        cover: { color: '', imgUrl: '' },
        attachments: [],
    }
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

// Pure helpers

function getBoardWithGroup(board, group) {
    var groups
    if (group.id) {
        groups = board.groups.map(currGroup => (currGroup.id === group.id) ? { ...currGroup, ...group } : currGroup)
    } else {
        var newGroup = { ...getEmptyGroup(), ...group, id: makeId() }
        groups = [...board.groups, newGroup]
    }
    return { ...board, groups }
}

function getBoardWithoutGroup(board, groupId) {
    return { ...board, groups: board.groups.filter(group => group.id !== groupId) }
}

function getBoardAfterGroupMove(board, { groupId, toIndex }) {
    var group = board.groups.find(group => group.id === groupId)
    if (!group) return board
    var groups = board.groups.filter(currGroup => currGroup.id !== groupId)
    groups.splice(toIndex, 0, group)
    return { ...board, groups }
}

function getBoardWithTask(board, groupId, task) {
    _getGroup(board, groupId)
    var groups = board.groups.map(group => {
        if (group.id !== groupId) return group
        var tasks
        if (task.id) {
            tasks = group.tasks.map(currTask => (currTask.id === task.id) ? { ...currTask, ...task } : currTask)
        } else {
            var newTask = { ...getEmptyTask(), ...task, id: makeId() }
            tasks = [...group.tasks, newTask]
        }
        return { ...group, tasks }
    })
    return { ...board, groups }
}

function getBoardWithoutTask(board, groupId, taskId) {
    _getGroup(board, groupId)
    var groups = board.groups.map(group => {
        if (group.id !== groupId) return group
        return { ...group, tasks: group.tasks.filter(task => task.id !== taskId) }
    })
    return { ...board, groups }
}

// Works for moving inside one list and between lists.
// toIndex is the position in the target list after the task was taken out.
function getBoardAfterTaskMove(board, { taskId, fromGroupId, toGroupId, toIndex }) {
    var fromGroup = board.groups.find(group => group.id === fromGroupId)
    var toGroup = board.groups.find(group => group.id === toGroupId)
    var task = fromGroup && fromGroup.tasks.find(task => task.id === taskId)
    if (!task || !toGroup) return board

    var groups = board.groups.map(group => {
        if (group.id !== fromGroupId && group.id !== toGroupId) return group
        var tasks = group.tasks.filter(currTask => currTask.id !== taskId)
        if (group.id === toGroupId) tasks.splice(toIndex, 0, task)
        return { ...group, tasks }
    })
    return { ...board, groups }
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

function _getGroup(board, groupId) {
    var group = board.groups.find(group => group.id === groupId)
    if (!group) throw new Error(`Cannot find group ${groupId} in board ${board._id}`)
    return group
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
