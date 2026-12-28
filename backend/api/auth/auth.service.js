import bcrypt from 'bcrypt'
import Cryptr from 'cryptr'
import { userService } from '../user/user.service.js'
import { httpError, isString } from '../../services/util.service.js'
import { logger } from '../../services/logger.service.js'

const SALT_ROUNDS = 10
const MAX_FAILED_LOGINS = 10
const THROTTLE_WINDOW_MS = 15 * 60 * 1000

export const authService = {
    initCryptr,
    signup,
    login,
    getLoginToken,
    validateToken,
}

// ---------- Token (Cryptr = encrypt / decrypt with a secret) ----------

var cryptr = null

// Called when the app starts, so a missing SECRET in production stops the server right away
function initCryptr() {
    if (cryptr) return cryptr
    var secret = process.env.SECRET
    if (!secret) {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('SECRET env var is required in production')
        }
        logger.warn('SECRET env var is missing - using an insecure development secret')
        secret = 'dev-only-insecure-secret'
    }
    cryptr = new Cryptr(secret)
    return cryptr
}

function getLoginToken(user) {
    var miniUser = { _id: user._id, fullname: user.fullname, isAdmin: user.isAdmin }
    return initCryptr().encrypt(JSON.stringify(miniUser))
}

// Returns { _id, fullname, isAdmin } or null if the token is missing / fake / broken
function validateToken(loginToken) {
    if (!isString(loginToken) || !loginToken) return null
    try {
        var miniUser = JSON.parse(initCryptr().decrypt(loginToken))
        if (!miniUser || !isString(miniUser._id)) return null
        return miniUser
    } catch (err) {
        return null
    }
}

// ---------- Login throttle (in memory, per username) ----------

var failedLogins = {} // { username: { count, resetAt } }

function _isThrottled(username) {
    var entry = failedLogins[username]
    if (!entry) return false
    if (Date.now() > entry.resetAt) {
        delete failedLogins[username]
        return false
    }
    return entry.count >= MAX_FAILED_LOGINS
}

function _addFailedLogin(username) {
    var entry = failedLogins[username]
    if (!entry || Date.now() > entry.resetAt) {
        entry = { count: 0, resetAt: Date.now() + THROTTLE_WINDOW_MS }
        failedLogins[username] = entry
    }
    entry.count++
}

// Every 15 minutes remove old entries so the object doesn't grow forever
setInterval(function () {
    for (var username in failedLogins) {
        if (Date.now() > failedLogins[username].resetAt) delete failedLogins[username]
    }
}, THROTTLE_WINDOW_MS).unref()

// ---------- Signup / Login ----------

async function signup(body) {
    var { username, password, fullname, imgUrl } = body || {}
    if (!isString(username) || !/^[a-zA-Z0-9_.-]{3,20}$/.test(username)) {
        throw httpError(400, 'username must be 3-20 chars: letters, numbers, _ . -')
    }
    if (!isString(password) || password.length < 6 || password.length > 72) {
        throw httpError(400, 'password must be 6-72 chars') // bcrypt only uses the first 72 bytes
    }
    if (!isString(fullname) || fullname.trim().length < 1 || fullname.length > 40) {
        throw httpError(400, 'fullname must be 1-40 chars')
    }
    if (imgUrl !== undefined && (!isString(imgUrl) || imgUrl.length > 500)) {
        throw httpError(400, 'imgUrl must be a string of up to 500 chars')
    }

    var existing = await userService.getByUsername(username)
    if (existing) throw httpError(409, 'Username already taken')

    var hash = await bcrypt.hash(password, SALT_ROUNDS)
    return userService.add({ username, password: hash, fullname: fullname.trim(), imgUrl })
}

// A hash of a random password. We compare against it when the username doesn't exist,
// so the response takes the same time and doesn't reveal which usernames exist
const FAKE_HASH = bcrypt.hashSync('not-a-real-password', SALT_ROUNDS)

async function login(body) {
    var { username, password } = body || {}
    if (!isString(username) || !isString(password)) {
        throw httpError(400, 'username and password must be strings')
    }
    if (_isThrottled(username)) {
        throw httpError(429, 'Too many failed login attempts, try again later')
    }

    var user = await userService.getByUsername(username)
    var isMatch = await bcrypt.compare(password, user ? user.password : FAKE_HASH)
    if (!user || !isMatch) {
        _addFailedLogin(username)
        throw httpError(401, 'Invalid username or password')
    }

    delete failedLogins[username]
    var userForClient = { ...user, _id: user._id.toString() }
    delete userForClient.password
    return userForClient
}
