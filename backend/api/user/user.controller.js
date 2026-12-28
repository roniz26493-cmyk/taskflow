import { userService } from './user.service.js'
import { httpError } from '../../services/util.service.js'

export async function getUsers(req, res) {
    var users = await userService.query()
    res.send(users)
}

export async function getUser(req, res) {
    var user = await userService.getById(req.params.id)
    res.send(user)
}

// Only the user himself or an admin
export async function updateUser(req, res) {
    var loggedinUser = req.loggedinUser
    if (loggedinUser._id !== req.params.id && !loggedinUser.isAdmin) {
        throw httpError(403, 'Not allowed to update this user')
    }
    var body = req.body || {}
    var user = await userService.update(req.params.id, { fullname: body.fullname, imgUrl: body.imgUrl })
    res.send(user)
}

// Admin only (the route uses requireAdmin)
export async function deleteUser(req, res) {
    await userService.remove(req.params.id)
    res.send({ msg: 'Deleted successfully' })
}
