import { authService } from '../api/auth/auth.service.js'
import { userService } from '../api/user/user.service.js'
import { httpError } from '../services/util.service.js'

// Reads the loginToken cookie, then re-reads the user from the db (a deleted user is logged out,
// and isAdmin always comes from the db). Sets req.loggedinUser = { _id, fullname, isAdmin }
export async function requireAuth(req, res, next) {
    try {
        var tokenUser = authService.validateToken(req.cookies.loginToken)
        if (!tokenUser) return next(httpError(401, 'Not logged in'))
        var user = await userService.getById(tokenUser._id).catch(function (err) {
            if (err.status === 404) return null
            throw err
        })
        if (!user) return next(httpError(401, 'Not logged in'))
        req.loggedinUser = { _id: user._id, fullname: user.fullname, isAdmin: !!user.isAdmin }
        next()
    } catch (err) {
        next(err)
    }
}

export function requireAdmin(req, res, next) {
    if (!req.loggedinUser || !req.loggedinUser.isAdmin) return next(httpError(403, 'Admin only'))
    next()
}
