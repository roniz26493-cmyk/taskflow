const { DEV, VITE_REMOTE } = import.meta.env

import { userService as local } from './user.service.local'
import { userService as remote } from './user.service.remote'

function getEmptyUser() {
    return {
        username: '', 
        password: '', 
        fullname: '',
        isAdmin: false,
        score: 100,
    }
}

// Local services are the default. Set VITE_REMOTE=true to use a real backend.
const service = (VITE_REMOTE === 'true') ? remote : local
export const userService = { ...service, getEmptyUser }

// Easy access to this service from the dev tools console
// when using script - dev / dev:local

if(DEV) window.userService = userService