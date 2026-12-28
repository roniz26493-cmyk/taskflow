import { isRemote } from '../env.service'
const { DEV } = import.meta.env

import { userService as local } from './user.service.local'
import { userService as remote } from './user.service.remote'

function getEmptyUser() {
    return {
        username: '', 
        password: '', 
        fullname: '',
    }
}

// Local services (localStorage) or the real backend, see env.service.js
const service = isRemote ? remote : local
export const userService = { ...service, getEmptyUser }

// Easy access to this service from the dev tools console (development only)

if(DEV) window.userService = userService