import { boardService } from './board.service.js'

export async function getBoards(req, res) {
    var boards = await boardService.query(req.loggedinUser)
    res.send(boards)
}

export async function getBoard(req, res) {
    var board = await boardService.getById(req.params.id, req.loggedinUser)
    res.send(board)
}

export async function addBoard(req, res) {
    var board = await boardService.add(req.body, req.loggedinUser)
    res.status(201).send(board)
}

export async function updateBoard(req, res) {
    var board = await boardService.update(req.params.id, req.body, req.loggedinUser)
    res.send(board)
}

export async function removeBoard(req, res) {
    await boardService.remove(req.params.id, req.loggedinUser)
    res.send({ msg: 'Deleted successfully' })
}
