import { authService } from '../api/auth/auth.service.js'
import { httpError } from '../services/util.service.js'

// Reads the loginToken cookie and sets req.loggedinUser = { _id, fullname, isAdmin }
export function requireAuth(req, res, next) {
    var loggedinUser = authService.validateToken(req.cookies.loginToken)
    if (!loggedinUser) return next(httpError(401, 'Not logged in'))
    req.loggedinUser = loggedinUser
    next()
}

export function requireAdmin(req, res, next) {
    if (!req.loggedinUser || !req.loggedinUser.isAdmin) return next(httpError(403, 'Admin only'))
    next()
}
