import { storageService } from '../async-storage.service'

const STORAGE_KEY_LOGGEDIN_USER = 'loggedinUser'

// Users in localStorage, for local development without the backend.
// NOT secure: passwords are kept as plain text in this browser. The real
// authentication is in the backend (user.service.remote.js).
export const userService = {
    login,
    logout,
    signup,
    getUsers,
    getById,
    remove,
    update,
    getLoggedinUser,
    saveLoggedinUser,
}

async function getUsers() {
    var users = await storageService.query('user')
    return users.map(_toClient)
}

async function getById(userId) {
    var user = await storageService.get('user', userId)
    return _toClient(user)
}

function remove(userId) {
    return storageService.remove('user', userId)
}

async function update({ _id, fullname, imgUrl }) {
    var user = await storageService.get('user', _id)
    if (fullname) user.fullname = fullname
    if (imgUrl !== undefined) user.imgUrl = imgUrl
    await storageService.put('user', user)

    // When an admin updates another user, the logged-in user stays the same
    var loggedinUser = getLoggedinUser()
    if (loggedinUser && loggedinUser._id === user._id) saveLoggedinUser(user)
    return _toClient(user)
}

async function login(userCred) {
    var users = await storageService.query('user')
    var user = users.find(user => user.username === userCred.username && user.password === userCred.password)
    if (!user) throw _authError(401, 'Wrong username or password')
    return saveLoggedinUser(user)
}

async function signup(userCred) {
    var users = await storageService.query('user')
    if (users.some(user => user.username === userCred.username)) throw _authError(409, 'Username is already taken')
    var user = await storageService.post('user', { ...userCred, imgUrl: userCred.imgUrl || '', isAdmin: false })
    return saveLoggedinUser(user)
}

async function logout() {
    sessionStorage.removeItem(STORAGE_KEY_LOGGEDIN_USER)
}

function getLoggedinUser() {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY_LOGGEDIN_USER))
}

function saveLoggedinUser(user) {
    user = {
        _id: user._id,
        fullname: user.fullname,
        imgUrl: user.imgUrl || '',
        isAdmin: !!user.isAdmin,
    }
    sessionStorage.setItem(STORAGE_KEY_LOGGEDIN_USER, JSON.stringify(user))
    return user
}

function _toClient(user) {
    var clientUser = { ...user }
    delete clientUser.password
    return clientUser
}

// Same shape as an axios error, so the pages can show the same messages in both modes
function _authError(status, msg) {
    var err = new Error(msg)
    err.response = { status, data: { err: msg } }
    return err
}
