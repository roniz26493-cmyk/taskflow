import { makeId, getDueStatus } from '../util.service'

// Board data rules shared by the local and the remote board service.
// The helpers are pure: they return a new board and never change the given one.

// Background colors a user can pick for a board (Trello-like palette)
var BOARD_COLORS = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91', '#4bbf6b', '#00aecc', '#838c91']

export function getEmptyBoard() {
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

export function getBoardColors() {
    return [...BOARD_COLORS]
}

// Labels every new board starts with, so cards can be labeled right away
export function getDefaultLabels() {
    return [
        { id: makeId(), title: 'Feature', color: '#61bd4f' },
        { id: makeId(), title: 'Design', color: '#ff9f1a' },
        { id: makeId(), title: 'Frontend', color: '#0079bf' },
        { id: makeId(), title: 'Backend', color: '#c377e0' },
        { id: makeId(), title: 'Bug', color: '#eb5a46' },
        { id: makeId(), title: 'Research', color: '#00c2e0' },
    ]
}

export function getEmptyGroup() {
    return { id: '', title: '', tasks: [] }
}

export function getEmptyTask() {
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

// Pure helpers

export function getBoardWithGroup(board, group) {
    var groups
    if (group.id) {
        groups = board.groups.map(currGroup => (currGroup.id === group.id) ? { ...currGroup, ...group } : currGroup)
    } else {
        var newGroup = { ...getEmptyGroup(), ...group, id: makeId() }
        groups = [...board.groups, newGroup]
    }
    return { ...board, groups }
}

export function getBoardWithoutGroup(board, groupId) {
    return { ...board, groups: board.groups.filter(group => group.id !== groupId) }
}

export function getBoardAfterGroupMove(board, { groupId, toIndex }) {
    var group = board.groups.find(group => group.id === groupId)
    if (!group) return board
    var groups = board.groups.filter(currGroup => currGroup.id !== groupId)
    groups.splice(toIndex, 0, group)
    return { ...board, groups }
}

export function getBoardWithTask(board, groupId, task) {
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

export function getBoardWithoutTask(board, groupId, taskId) {
    _getGroup(board, groupId)
    var groups = board.groups.map(group => {
        if (group.id !== groupId) return group
        return { ...group, tasks: group.tasks.filter(task => task.id !== taskId) }
    })
    return { ...board, groups }
}

// Works for moving inside one list and between lists.
// toIndex is the position in the target list after the task was taken out.
export function getBoardAfterTaskMove(board, { taskId, fromGroupId, toGroupId, toIndex }) {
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

function _getGroup(board, groupId) {
    var group = board.groups.find(group => group.id === groupId)
    if (!group) throw new Error(`Cannot find group ${groupId} in board ${board._id}`)
    return group
}

// Board filter (like Trello's "Filter" menu).
// due: '' | 'overdue' | 'soon' | 'complete' | 'none'
export function getEmptyFilter() {
    return { txt: '', memberIds: [], labelIds: [], due: '' }
}

export function isFilterActive(filterBy) {
    return !!(filterBy.txt.trim() || filterBy.memberIds.length || filterBy.labelIds.length || filterBy.due)
}

// Returns the tasks that match every part of the filter
export function filterTasks(tasks, filterBy) {
    if (!isFilterActive(filterBy)) return tasks
    var txt = filterBy.txt.trim().toLowerCase()
    return tasks.filter(task => {
        if (txt && !(task.title || '').toLowerCase().includes(txt) && !(task.description || '').toLowerCase().includes(txt)) return false
        if (filterBy.memberIds.length && !filterBy.memberIds.some(id => (task.memberIds || []).includes(id))) return false
        if (filterBy.labelIds.length && !filterBy.labelIds.some(id => (task.labelIds || []).includes(id))) return false
        if (filterBy.due === 'none') return !task.dueDate
        if (filterBy.due && getDueStatus(task.dueDate, task.dueComplete) !== filterBy.due) return false
        return true
    })
}
