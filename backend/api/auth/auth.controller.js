import { authService, isDevOrTest } from './auth.service.js'

function _cookieOptions() {
    return {
        httpOnly: true, // JavaScript in the browser can't read it
        sameSite: 'lax',
        secure: !isDevOrTest(), // secure everywhere except development and tests
    }
}

function _setLoginCookie(res, user) {
    var loginToken = authService.getLoginToken(user)
    var options = _cookieOptions()
    options.maxAge = 1000 * 60 * 60 * 24 * 7 // 7 days
    res.cookie('loginToken', loginToken, options)
}

export async function signup(req, res) {
    var user = await authService.signup(req.body)
    _setLoginCookie(res, user)
    res.status(201).send(user)
}

export async function login(req, res) {
    var user = await authService.login(req.body)
    _setLoginCookie(res, user)
    res.send(user)
}

export function logout(req, res) {
    res.clearCookie('loginToken', _cookieOptions())
    res.send({ msg: 'Logged out successfully' })
}
