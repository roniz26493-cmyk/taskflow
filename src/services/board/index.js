import { isRemote } from '../env.service'
import { boardService as local } from './board.service.local'
import { boardService as remote } from './board.service.remote'

// The local service (localStorage) or the remote one (real backend).
// Both have the same functions.
export const boardService = isRemote ? remote : local
