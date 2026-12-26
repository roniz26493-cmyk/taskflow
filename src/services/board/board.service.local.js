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

function query() {
    return storageService.query(STORAGE_KEY)
}

function getById(boardId) {
    return storageService.get(STORAGE_KEY, boardId)
}

async function remove(boardId) {
    await storageService.remove(STORAGE_KEY, boardId)
}

async function save(board) {
    var savedBoard
    if (board._id) {
        savedBoard = await storageService.put(STORAGE_KEY, board)
    } else {
        savedBoard = await storageService.post(STORAGE_KEY, board)
    }
    return savedBoard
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
async function saveGroup(boardId, group) {
    var board = await getById(boardId)
    if (group.id) {
        board.groups = board.groups.map(currGroup => (currGroup.id === group.id) ? { ...currGroup, ...group } : currGroup)
    } else {
        var newGroup = { ...getEmptyGroup(), ...group, id: makeId() }
        board.groups = [...board.groups, newGroup]
    }
    return save(board)
}

async function removeGroup(boardId, groupId) {
    var board = await getById(boardId)
    board.groups = board.groups.filter(group => group.id !== groupId)
    return save(board)
}

// Tasks

// Adds the task if it has no id, otherwise updates it
async function saveTask(boardId, groupId, task) {
    var board = await getById(boardId)
    var group = _getGroup(board, groupId)
    if (task.id) {
        group.tasks = group.tasks.map(currTask => (currTask.id === task.id) ? { ...currTask, ...task } : currTask)
    } else {
        var newTask = { ...getEmptyTask(), ...task, id: makeId() }
        group.tasks = [...group.tasks, newTask]
    }
    return save(board)
}

async function removeTask(boardId, groupId, taskId) {
    var board = await getById(boardId)
    var group = _getGroup(board, groupId)
    group.tasks = group.tasks.filter(task => task.id !== taskId)
    return save(board)
}

// Kept for backward compatibility
function addTask(boardId, groupId, title) {
    return saveTask(boardId, groupId, { title })
}

// Private functions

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
