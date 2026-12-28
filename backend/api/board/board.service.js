import { ObjectId } from 'mongodb'
import { getCollection } from '../../services/db.service.js'
import { userService } from '../user/user.service.js'
import { httpError, isValidId, isString, isObject } from '../../services/util.service.js'

export const boardService = {
    query,
    getById,
    add,
    update,
    remove,
}

// Returns the board for the client: _id as a string
function _toClient(board) {
    return { ...board, _id: board._id.toString() }
}

function _isMember(board, userId) {
    return board.members.some(function (member) {
        return member._id === userId
    })
}

// ---------- Validation ----------

// Checks the board sent by the client. Throws 400 on bad input.
// isNew = true (POST): missing arrays default to []. isNew = false (PUT): groups, labels and members are required.
function _validateBoard(body, isNew) {
    if (!isObject(body)) throw httpError(400, 'Board must be an object')
    if (!isString(body.title) || body.title.trim().length < 1 || body.title.length > 200) {
        throw httpError(400, 'title must be a string of 1-200 chars')
    }
    if (body.isStarred !== undefined && typeof body.isStarred !== 'boolean') {
        throw httpError(400, 'isStarred must be a boolean')
    }
    if (body.style !== undefined && !isObject(body.style)) {
        throw httpError(400, 'style must be an object')
    }

    var arrayFields = ['groups', 'labels', 'members']
    arrayFields.forEach(function (field) {
        if (body[field] === undefined && isNew) return
        if (!Array.isArray(body[field])) throw httpError(400, field + ' must be an array')
    })
    if (body.activities !== undefined && !Array.isArray(body.activities)) {
        throw httpError(400, 'activities must be an array')
    }

    ;(body.members || []).forEach(function (member) {
        if (!isObject(member) || !isString(member._id) || !isString(member.fullname)) {
            throw httpError(400, 'Each member needs a string _id and fullname')
        }
        if (member.imgUrl !== undefined && !isString(member.imgUrl)) {
            throw httpError(400, 'member imgUrl must be a string')
        }
    })
    ;(body.labels || []).forEach(function (label) {
        if (!isObject(label) || !isString(label.id)) throw httpError(400, 'Each label needs a string id')
    })
    ;(body.groups || []).forEach(function (group) {
        if (!isObject(group) || !isString(group.id) || !isString(group.title)) {
            throw httpError(400, 'Each group needs a string id and title')
        }
        if (!Array.isArray(group.tasks)) throw httpError(400, 'group.tasks must be an array')
        group.tasks.forEach(function (task) {
            if (!isObject(task) || !isString(task.id) || !isString(task.title)) {
                throw httpError(400, 'Each task needs a string id and title')
            }
        })
    })
}

// The creator is always the first member. Every other member must be an existing user,
// and their name and image come from the users collection (not from the client).
// oldMembers = the members already stored. If one of them was deleted as a user, it is dropped silently.
// A NEW unknown member is a 400.
async function _buildMembers(clientMembers, creator, oldMembers) {
    var oldIds = (oldMembers || []).map(function (member) { return member._id })
    var ids = []
    clientMembers.forEach(function (member) {
        var id = member._id.toLowerCase()
        if (id !== creator._id && !ids.includes(id)) ids.push(id)
    })
    var isNewId = function (id) { return !oldIds.includes(id) }
    if (ids.some(function (id) { return isNewId(id) && !isValidId(id) })) throw httpError(400, 'Unknown member')
    var users = await userService.getByIds(ids.filter(isValidId))
    var members = [creator]
    ids.forEach(function (id) {
        var user = users.find(function (u) { return u._id === id })
        if (!user && isNewId(id)) throw httpError(400, 'Unknown member')
        if (!user) return // an old member whose user was deleted
        members.push({ _id: user._id, fullname: user.fullname, imgUrl: user.imgUrl || '' })
    })
    return members
}

// ---------- CRUDL ----------

// Only the boards where the user is a member, as miniBoards
async function query(loggedinUser) {
    var collection = await getCollection('board')
    var boards = await collection
        .find({ 'members._id': loggedinUser._id })
        .project({ title: 1, isStarred: 1, style: 1, createdBy: 1, members: 1 })
        .toArray()
    return boards.map(_toClient)
}

async function getById(boardId, loggedinUser) {
    var board = await _getBoardOr404(boardId)
    if (!_isMember(board, loggedinUser._id)) throw httpError(403, 'You are not a member of this board')
    return _toClient(board)
}

async function add(body, loggedinUser) {
    _validateBoard(body, true)

    // The token has no imgUrl, so read the creator from the db
    var creator = await userService.getById(loggedinUser._id)
    var creatorMini = { _id: creator._id, fullname: creator.fullname, imgUrl: creator.imgUrl || '' }

    var members = await _buildMembers(body.members || [], creatorMini)

    // Build the document from known fields only, the client can't set _id, createdAt, createdBy
    var board = {
        title: body.title.trim(),
        isStarred: body.isStarred || false,
        createdAt: Date.now(),
        createdBy: creatorMini,
        style: body.style || {},
        labels: body.labels || [],
        members: members,
        groups: body.groups || [],
        activities: body.activities || [],
    }
    var collection = await getCollection('board')
    var res = await collection.insertOne(board)
    board._id = res.insertedId
    return _toClient(board)
}

async function update(boardId, body, loggedinUser) {
    var stored = await _getBoardOr404(boardId)
    if (!_isMember(stored, loggedinUser._id)) throw httpError(403, 'You are not a member of this board')
    _validateBoard(body, false)

    // _id, createdAt and createdBy are never replaced. The rest comes from the client
    var toSet = {
        title: body.title.trim(),
        labels: body.labels,
        members: await _buildMembers(body.members, stored.createdBy, stored.members),
        groups: body.groups,
    }
    if (body.isStarred !== undefined) toSet.isStarred = body.isStarred
    if (body.style !== undefined) toSet.style = body.style
    if (body.activities !== undefined) toSet.activities = body.activities

    var collection = await getCollection('board')
    var saved = await collection.findOneAndUpdate(
        { _id: stored._id },
        { $set: toSet },
        { returnDocument: 'after' }
    )
    if (!saved) throw httpError(404, 'Board not found')
    return _toClient(saved)
}

// Only the creator or an admin
async function remove(boardId, loggedinUser) {
    var board = await _getBoardOr404(boardId)
    var isCreator = board.createdBy && board.createdBy._id === loggedinUser._id
    if (!isCreator && !loggedinUser.isAdmin) throw httpError(403, 'Only the creator can delete this board')
    var collection = await getCollection('board')
    await collection.deleteOne({ _id: board._id })
}

async function _getBoardOr404(boardId) {
    if (!isValidId(boardId)) throw httpError(404, 'Board not found')
    var collection = await getCollection('board')
    var board = await collection.findOne({ _id: new ObjectId(boardId) })
    if (!board) throw httpError(404, 'Board not found')
    return board
}
