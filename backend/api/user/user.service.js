import { ObjectId } from 'mongodb'
import { getCollection } from '../../services/db.service.js'
import { httpError, isValidId, isString } from '../../services/util.service.js'

export const userService = {
    query,
    getById,
    getByIds,
    getByUsername,
    add,
    update,
    remove,
}

// Returns the user for the client: _id as a string and NO password
function _toClient(user) {
    var clean = { ...user, _id: user._id.toString() }
    delete clean.password
    return clean
}

async function query() {
    var collection = await getCollection('user')
    var users = await collection.find({}).toArray()
    return users.map(_toClient)
}

async function getById(userId) {
    if (!isValidId(userId)) throw httpError(404, 'User not found')
    var collection = await getCollection('user')
    var user = await collection.findOne({ _id: new ObjectId(userId) })
    if (!user) throw httpError(404, 'User not found')
    return _toClient(user)
}

// ids must all be valid ObjectId strings. Returns the users that exist
async function getByIds(ids) {
    var collection = await getCollection('user')
    var users = await collection.find({ _id: { $in: ids.map(function (id) { return new ObjectId(id) }) } }).toArray()
    return users.map(_toClient)
}

// Used only by the auth service. Returns the raw document WITH the password hash
async function getByUsername(username) {
    if (!isString(username)) return null // never let an object (e.g. { $ne: '' }) reach the query
    var collection = await getCollection('user')
    return collection.findOne({ username: username })
}

// user.password must already be a bcrypt hash
async function add(user) {
    var userToAdd = {
        username: user.username,
        password: user.password,
        fullname: user.fullname,
        imgUrl: user.imgUrl || '',
        isAdmin: false,
        createdAt: Date.now(),
    }
    var collection = await getCollection('user')
    try {
        var res = await collection.insertOne(userToAdd)
    } catch (err) {
        if (err.code === 11000) throw httpError(409, 'Username already taken')
        throw err
    }
    userToAdd._id = res.insertedId
    return _toClient(userToAdd)
}

async function update(userId, fields) {
    if (!isValidId(userId)) throw httpError(404, 'User not found')
    var toSet = {}
    if (fields.fullname !== undefined) {
        if (!isString(fields.fullname) || fields.fullname.trim().length < 1 || fields.fullname.length > 40) {
            throw httpError(400, 'fullname must be a string of 1-40 chars')
        }
        toSet.fullname = fields.fullname.trim()
    }
    if (fields.imgUrl !== undefined) {
        if (!isString(fields.imgUrl) || fields.imgUrl.length > 500) {
            throw httpError(400, 'imgUrl must be a string of up to 500 chars')
        }
        toSet.imgUrl = fields.imgUrl
    }
    if (!Object.keys(toSet).length) throw httpError(400, 'Nothing to update')

    var collection = await getCollection('user')
    var res = await collection.findOneAndUpdate(
        { _id: new ObjectId(userId) },
        { $set: toSet },
        { returnDocument: 'after' }
    )
    if (!res) throw httpError(404, 'User not found')
    return _toClient(res)
}

async function remove(userId) {
    if (!isValidId(userId)) throw httpError(404, 'User not found')
    var collection = await getCollection('user')
    var res = await collection.deleteOne({ _id: new ObjectId(userId) })
    if (res.deletedCount === 0) throw httpError(404, 'User not found')
    // Remove the deleted user from the members of all boards
    var boardCollection = await getCollection('board')
    await boardCollection.updateMany({ 'members._id': userId }, { $pull: { members: { _id: userId } } })
}
