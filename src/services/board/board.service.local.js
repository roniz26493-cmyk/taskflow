import { storageService } from '../async-storage.service'
import boardsData from '../../data/board.json'
import { makeId, saveToStorage, loadFromStorage } from '../util.service'
const STORAGE_KEY = 'board'

export const boardService = {
    query,
    getById,
    save,
    remove,
    getEmptyBoard,
    getEmptyGroup,
    getEmptyTask,
    saveGroup,
    removeGroup,
    saveTask,
    removeTask,
    addTask,
}

// Seed the demo boards once, before any query or getById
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

function getEmptyGroup() {
    return { id: '', title: '', tasks: [] }
}

function getEmptyTask() {
    return { id: '', title: '', description: '', dueDate: '', labelIds: [], memberIds: [] }
}

// Groups

// Adds the group if it has no id, otherwise updates it
function saveGroup(boardId, group) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        if (group.id) {
            board.groups = board.groups.map(currGroup => (currGroup.id === group.id) ? { ...currGroup, ...group } : currGroup)
        } else {
            var newGroup = { ...getEmptyGroup(), ...group, id: makeId() }
            board.groups = [...board.groups, newGroup]
        }
        return _save(board)
    })
}

function removeGroup(boardId, groupId) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        board.groups = board.groups.filter(group => group.id !== groupId)
        return _save(board)
    })
}

// Tasks

// Adds the task if it has no id, otherwise updates it
function saveTask(boardId, groupId, task) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        var group = _getGroup(board, groupId)
        if (task.id) {
            group.tasks = group.tasks.map(currTask => (currTask.id === task.id) ? { ...currTask, ...task } : currTask)
        } else {
            var newTask = { ...getEmptyTask(), ...task, id: makeId() }
            group.tasks = [...group.tasks, newTask]
        }
        return _save(board)
    })
}

function removeTask(boardId, groupId, taskId) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        var group = _getGroup(board, groupId)
        group.tasks = group.tasks.filter(task => task.id !== taskId)
        return _save(board)
    })
}

// Kept for backward compatibility
function addTask(boardId, groupId, title) {
    return saveTask(boardId, groupId, { title })
}

// Private functions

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
    if (boards && boards.length) return
    saveToStorage(STORAGE_KEY, boardsData)
}
