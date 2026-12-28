import express from 'express'
import { requireAuth, requireAdmin } from '../../middlewares/requireAuth.middleware.js'
import { getUsers, getUser, updateUser, deleteUser } from './user.controller.js'

export const userRoutes = express.Router()

userRoutes.use(requireAuth)

userRoutes.get('/', getUsers)
userRoutes.get('/:id', getUser)
userRoutes.put('/:id', updateUser)
userRoutes.delete('/:id', requireAdmin, deleteUser)
