// Fills the database with demo users and boards from ../src/data/board.json
//   DEMO_PASSWORD=xxxxxx npm run seed             (refuses if data already exists)
//   DEMO_PASSWORD=xxxxxx npm run seed -- --reset  (deletes all users and boards first)
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import bcrypt from 'bcrypt'
import { getCollection, closeDb } from '../services/db.service.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '..', '.env') })

async function main() {
    var password = process.env.DEMO_PASSWORD
    if (!password || password.length < 6) {
        throw new Error('DEMO_PASSWORD env var is required (at least 6 chars)')
    }
    var isReset = process.argv.includes('--reset')
    if (isReset && process.env.NODE_ENV === 'production') {
        throw new Error('--reset is not allowed when NODE_ENV=production')
    }

    var userCollection = await getCollection('user')
    var boardCollection = await getCollection('board')

    var hasData = (await userCollection.countDocuments()) > 0 || (await boardCollection.countDocuments()) > 0
    if (hasData && !isReset) {
        throw new Error('The database already has users or boards. Run with --reset to delete them first.')
    }
    if (isReset) {
        console.log('Resetting database: ' + (process.env.DB_NAME || 'taskflow_db'))
        await userCollection.deleteMany({})
        await boardCollection.deleteMany({})
    }

    var demoBoards = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'board.json'), 'utf8'))

    // 1. Collect every distinct member of the demo boards
    var demoMembers = {} // { oldId: { fullname, imgUrl } }
    demoBoards.forEach(function (board) {
        board.members.concat(board.createdBy ? [board.createdBy] : []).forEach(function (member) {
            if (!demoMembers[member._id]) demoMembers[member._id] = { fullname: member.fullname, imgUrl: member.imgUrl || '' }
        })
    })

    // 2. Create a user for each one + the demo user
    var hash = await bcrypt.hash(password, 10)
    var usedNames = { demo: true }
    var idMap = {} // { oldId: { _id, fullname, imgUrl } } with the new string id
    var usersToInsert = []
    var count = 0

    for (var oldId in demoMembers) {
        count++
        var member = demoMembers[oldId]
        var username = member.fullname.toLowerCase().replace(/[^a-z0-9_.-]/g, '')
        if (username.length < 3 || username.length > 20) username = 'member' + count
        while (usedNames[username]) username = username + count
        usedNames[username] = true
        usersToInsert.push({ oldId: oldId, doc: _makeUser(username, hash, member.fullname, member.imgUrl) })
    }
    var demoUser = _makeUser('demo', hash, 'Demo User', '')
    usersToInsert.push({ oldId: null, doc: demoUser })

    var res = await userCollection.insertMany(usersToInsert.map(function (item) { return item.doc }))
    usersToInsert.forEach(function (item, idx) {
        var mini = { _id: res.insertedIds[idx].toString(), fullname: item.doc.fullname, imgUrl: item.doc.imgUrl }
        if (item.oldId) idMap[item.oldId] = mini
        else demoUser.mini = mini
    })
    var demoMini = demoUser.mini

    // 3. Insert the boards with the new user ids
    var boards = demoBoards.map(function (board) {
        var members = board.members.map(function (member) { return idMap[member._id] })
        if (!members.some(function (member) { return member._id === demoMini._id })) members.push(demoMini)
        return {
            title: board.title,
            isStarred: board.isStarred || false,
            createdAt: board.createdAt || Date.now(),
            createdBy: board.createdBy ? idMap[board.createdBy._id] : demoMini,
            style: board.style || {},
            labels: board.labels || [],
            members: members,
            groups: (board.groups || []).map(function (group) {
                return { ...group, tasks: (group.tasks || []).map(function (task) { return _fillTask(task, idMap) }) }
            }),
            activities: board.activities || [],
        }
    })
    await boardCollection.insertMany(boards)
    console.log('Seeded ' + usersToInsert.length + ' users and ' + boards.length + ' boards.')
    console.log('Usernames: ' + usersToInsert.map(function (item) { return item.doc.username }).join(', '))
}

function _makeUser(username, hash, fullname, imgUrl) {
    return { username: username, password: hash, fullname: fullname, imgUrl: imgUrl || '', isAdmin: false, createdAt: Date.now() }
}

// Adds the fields that older demo tasks don't have, and maps member ids to the new user ids
function _fillTask(task, idMap) {
    return {
        description: '',
        dueDate: '',
        dueComplete: false,
        labelIds: [],
        checklists: [],
        cover: { color: '', imgUrl: '' },
        attachments: [],
        ...task,
        memberIds: (task.memberIds || []).map(function (oldId) { return idMap[oldId] ? idMap[oldId]._id : oldId }),
    }
}

main()
    .catch(function (err) {
        console.error('Seed failed: ' + err.message)
        process.exitCode = 1
    })
    .finally(closeDb)
