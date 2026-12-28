import { httpService } from '../http.service'

const STORAGE_KEY_LOGGEDIN_USER = 'loggedinUser'

// Users through the backend (docs/API.md). The login cookie is httpOnly:
// sessionStorage only keeps the public user details for the UI.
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

function getUsers() {
    return httpService.get('user')
}

function getById(userId) {
    return httpService.get(`user/${userId}`)
}

function remove(userId) {
    return httpService.delete(`user/${userId}`)
}

// Only fullname and imgUrl can be changed
async function update({ _id, fullname, imgUrl }) {
    var user = await httpService.put(`user/${_id}`, { fullname, imgUrl })
    // When an admin updates another user, the logged-in user stays the same
    var loggedinUser = getLoggedinUser()
    if (loggedinUser && loggedinUser._id === user._id) saveLoggedinUser(user)
    return user
}

async function login(userCred) {
    var user = await httpService.post('auth/login', userCred)
    return saveLoggedinUser(user)
}

async function signup(userCred) {
    var user = await httpService.post('auth/signup', userCred)
    return saveLoggedinUser(user)
}

async function logout() {
    sessionStorage.removeItem(STORAGE_KEY_LOGGEDIN_USER)
    return await httpService.post('auth/logout')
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
