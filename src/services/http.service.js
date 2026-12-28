import Axios from 'axios'

// Same origin in production (the backend serves the app) and in development
// (the Vite dev server forwards /api to the backend, see vite.config.js)
const BASE_URL = '/api/'


const axios = Axios.create({ withCredentials: true })

export const httpService = {
    get(endpoint, data) {
        return ajax(endpoint, 'GET', data)
    },
    post(endpoint, data) {
        return ajax(endpoint, 'POST', data)
    },
    put(endpoint, data) {
        return ajax(endpoint, 'PUT', data)
    },
    delete(endpoint, data) {
        return ajax(endpoint, 'DELETE', data)
    }
}

async function ajax(endpoint, method = 'GET', data = null) {
    const url = `${BASE_URL}${endpoint}`
    const params = (method === 'GET') ? data : null
    
    const options = { url, method, data, params }

    try {
        const res = await axios(options)
        return res.data
    } catch (err) {
        // The request data is not logged: it can hold a password
        console.log(`Request failed: ${method} ${endpoint}`, err.response ? err.response.status : err.message)
        // Not logged in (or the login expired): forget the saved user and go to the login page.
        // A failed login itself also answers 401, so auth requests are left to the page.
        if (err.response && err.response.status === 401 && !endpoint.startsWith('auth/')) {
            sessionStorage.clear()
            if (!window.location.pathname.startsWith('/auth')) window.location.assign('/auth/login?expired=1')
        }
        throw err
    }
}