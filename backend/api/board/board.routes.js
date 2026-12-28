import express from 'express'
import { requireAuth } from '../../middlewares/requireAuth.middleware.js'
import { getBoards, getBoard, addBoard, updateBoard, removeBoard } from './board.controller.js'

export const boardRoutes = express.Router()

boardRoutes.use(requireAuth)

boardRoutes.get('/', getBoards)
boardRoutes.get('/:id', getBoard)
boardRoutes.post('/', addBoard)
boardRoutes.put('/:id', updateBoard)
boardRoutes.delete('/:id', removeBoard)
