import { storageService } from '../async-storage.service'
import boardData from '../../data/board.json'
import { makeId } from '../util.service'
const STORAGE_KEY = 'board'

export const boardService = {
    query,
    getById,
    save,
    remove,
    addTask,
    removeTask
}


async function query() {
    var boards = await storageService.query(STORAGE_KEY)
    if (!boards.length) {
        await storageService.post(STORAGE_KEY, boardData)
        boards = await storageService.query(STORAGE_KEY)
    }
    return boards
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

async function addTask(boardId, groupId, title) {
    var board = await getById(boardId)
    var group = board.groups.find(group => group.id === groupId)
    var newTask = { id: makeId(), title }
    group.tasks = [...group.tasks, newTask]
    return save(board)
}
async function removeTask(boardId, groupId, taskId) {
    var board = await getById(boardId)
    var group = board.groups.find(group => group.id === groupId)
    group.tasks = group.tasks.filter(task => task.id !== taskId)
    return save(board)
}