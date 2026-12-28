import { Outlet, useNavigate } from 'react-router'
import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'

import { login, signup } from '../store/actions/user.actions'
import { IconBoard } from '../cmps/Icons'

// Trello-like login / signup card. The forms are nested routes: /auth/login, /auth/signup
export function LoginSignup() {
    return (
        <section className="login-page">
            <div className="login-card">
                <div className="login-logo"><IconBoard size={28} /> TaskFlow</div>
                <Outlet />
            </div>
        </section>
    )
}

export function Login() {
    var [searchParams] = useSearchParams()
    var [credentials, setCredentials] = useState({ username: '', password: '' })
    // Set when the app was sent here because the login expired
    var [error, setError] = useState(searchParams.get('expired') ? 'Your session has expired. Please log in again.' : '')
    var [isSending, setIsSending] = useState(false)
    var navigate = useNavigate()

    async function onLogin(ev) {
        ev.preventDefault()
        if (!credentials.username || !credentials.password) return
        setIsSending(true)
        setError('')
        try {
            await login(credentials)
            navigate('/board')
        } catch (err) {
            setError(getErrorMsg(err, 'Cannot log in, please try again'))
            setIsSending(false)
        }
    }

    function handleChange(ev) {
        setCredentials({ ...credentials, [ev.target.name]: ev.target.value })
    }

    return (
        <form className="login-form" onSubmit={onLogin}>
            <h1>Log in to continue</h1>
            {error && <p className="login-error" role="alert">{error}</p>}
            <input className="input" name="username" value={credentials.username} onChange={handleChange}
                placeholder="Username" autoComplete="username" autoFocus required aria-label="Username" />
            <input className="input" type="password" name="password" value={credentials.password} onChange={handleChange}
                placeholder="Password" autoComplete="current-password" required aria-label="Password" />
            <button className="btn btn-primary btn-block" disabled={isSending}>{isSending ? 'Logging in...' : 'Log in'}</button>
            <p className="login-switch">Don&apos;t have an account? <Link to="/auth/signup">Sign up</Link></p>
        </form>
    )
}

export function Signup() {
    var [credentials, setCredentials] = useState({ fullname: '', username: '', password: '' })
    var [error, setError] = useState('')
    var [isSending, setIsSending] = useState(false)
    var navigate = useNavigate()

    async function onSignup(ev) {
        ev.preventDefault()
        var msg = validate(credentials)
        if (msg) return setError(msg)
        setIsSending(true)
        setError('')
        try {
            await signup({ ...credentials, fullname: credentials.fullname.trim() })
            navigate('/board')
        } catch (err) {
            setError(getErrorMsg(err, 'Cannot sign up, please try again'))
            setIsSending(false)
        }
    }

    function handleChange(ev) {
        setCredentials({ ...credentials, [ev.target.name]: ev.target.value })
    }

    return (
        <form className="signup-form" onSubmit={onSignup}>
            <h1>Sign up to continue</h1>
            {error && <p className="login-error" role="alert">{error}</p>}
            <input className="input" name="fullname" value={credentials.fullname} onChange={handleChange}
                placeholder="Full name" autoComplete="name" autoFocus required maxLength={40} aria-label="Full name" />
            <input className="input" name="username" value={credentials.username} onChange={handleChange}
                placeholder="Username" autoComplete="username" required maxLength={20} aria-label="Username" />
            <input className="input" type="password" name="password" value={credentials.password} onChange={handleChange}
                placeholder="Password (at least 6 characters)" autoComplete="new-password" required aria-label="Password" />
            <button className="btn btn-primary btn-block" disabled={isSending}>{isSending ? 'Signing up...' : 'Sign up'}</button>
            <p className="login-switch">Already have an account? <Link to="/auth/login">Log in</Link></p>
        </form>
    )
}

// Same rules as the backend (docs/API.md), so most mistakes are shown before sending
function validate({ fullname, username, password }) {
    if (!fullname.trim()) return 'Please enter your full name'
    if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(username)) return 'Username: 3-20 letters, numbers, dots, dashes or underscores'
    if (password.length < 6) return 'Password must be at least 6 characters'
    return ''
}

// The server error message, or a general one
function getErrorMsg(err, defaultMsg) {
    var status = err.response && err.response.status
    if (status === 401) return 'Wrong username or password'
    if (status === 409) return 'This username is already taken'
    if (status === 429) return 'Too many attempts. Please try again in a few minutes'
    return (err.response && err.response.data && err.response.data.err) || defaultMsg
}
