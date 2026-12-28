import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Cryptr from 'cryptr'
import { MongoMemoryServer } from 'mongodb-memory-server'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

var mongod = null
var server = null
var baseUrl = ''
var closeDb = null

before(async function () {
    mongod = await MongoMemoryServer.create()
    process.env.MONGO_URL = mongod.getUri()
    process.env.DB_NAME = 'taskflow_test_' + Date.now()
    process.env.NODE_ENV = 'test'
    process.env.SECRET = 'test-secret'

    // Import after the env vars are set
    var serverModule = await import('../server.js')
    var dbModule = await import('../services/db.service.js')
    closeDb = dbModule.closeDb
    await new Promise(function (resolve) {
        server = serverModule.createApp().listen(0, resolve)
    })
    baseUrl = 'http://127.0.0.1:' + server.address().port
})

after(async function () {
    if (server) await new Promise(function (resolve) { server.close(resolve) })
    if (closeDb) await closeDb()
    if (mongod) await mongod.stop()
})

// A tiny client that remembers the loginToken cookie, like a browser
function makeClient() {
    var cookie = ''
    return {
        async call(method, url, body) {
            var headers = {}
            if (body !== undefined) headers['Content-Type'] = 'application/json'
            if (cookie) headers['Cookie'] = cookie
            var res = await fetch(baseUrl + '/api' + url, {
                method: method,
                headers: headers,
                body: body === undefined ? undefined : JSON.stringify(body),
            })
            var setCookie = res.headers.getSetCookie()
            if (setCookie.length) {
                var first = setCookie[0].split(';')[0]
                cookie = first.endsWith('=') ? '' : first // logout clears it
            }
            var text = await res.text()
            return { status: res.status, text: text, data: text ? JSON.parse(text) : null, setCookie: setCookie }
        },
    }
}

var counter = 0
async function signupUser(prefix) {
    counter++
    var client = makeClient()
    var res = await client.call('POST', '/auth/signup', {
        username: (prefix || 'user') + counter,
        password: 'secret123',
        fullname: 'Test ' + counter,
    })
    assert.equal(res.status, 201)
    client.user = res.data
    return client
}

function newBoard(extra) {
    return { title: 'My board', style: { backgroundColor: '#0079bf' }, labels: [], members: [], groups: [], ...extra }
}

test('signup sets an httpOnly cookie and does not return the password', async function () {
    var client = makeClient()
    var res = await client.call('POST', '/auth/signup', { username: 'roni', password: 'secret123', fullname: 'Roni Z' })
    assert.equal(res.status, 201)
    assert.equal(res.data.username, 'roni')
    assert.equal(res.data.password, undefined)
    assert.match(res.data._id, /^[0-9a-f]{24}$/)
    assert.equal(res.data.isAdmin, false)
    var cookie = res.setCookie[0]
    assert.match(cookie, /loginToken=/)
    assert.match(cookie, /HttpOnly/i)
    assert.match(cookie, /SameSite=Lax/i)
})

test('duplicate signup returns 409', async function () {
    var client = makeClient()
    var res = await client.call('POST', '/auth/signup', { username: 'roni', password: 'secret123', fullname: 'Other' })
    assert.equal(res.status, 409)
})

test('signup validates input (400), including non-strings', async function () {
    var client = makeClient()
    var bad = [
        { username: 'ab', password: 'secret123', fullname: 'x' },
        { username: 'bad name!', password: 'secret123', fullname: 'x' },
        { username: 'gooduser', password: '123', fullname: 'x' },
        { username: 'gooduser', password: 'secret123', fullname: '' },
        { username: { $ne: '' }, password: 'secret123', fullname: 'x' },
        { username: 'gooduser', password: { $ne: '' }, fullname: 'x' },
    ]
    for (var body of bad) {
        var res = await client.call('POST', '/auth/signup', body)
        assert.equal(res.status, 400, JSON.stringify(body))
    }
})

test('login works, wrong password is 401, operator injection is 400', async function () {
    var client = makeClient()
    var res = await client.call('POST', '/auth/login', { username: 'roni', password: 'secret123' })
    assert.equal(res.status, 200)
    assert.equal(res.data.password, undefined)
    assert.match(res.setCookie[0], /loginToken=/)

    res = await makeClient().call('POST', '/auth/login', { username: 'roni', password: 'wrongpass' })
    assert.equal(res.status, 401)
    res = await makeClient().call('POST', '/auth/login', { username: 'nobody', password: 'secret123' })
    assert.equal(res.status, 401)
    res = await makeClient().call('POST', '/auth/login', { username: { $ne: '' }, password: { $ne: '' } })
    assert.equal(res.status, 400)
})

test('logout clears the cookie', async function () {
    var client = await signupUser('logout')
    var res = await client.call('GET', '/board')
    assert.equal(res.status, 200)
    res = await client.call('POST', '/auth/logout')
    assert.equal(res.status, 200)
    res = await client.call('GET', '/board')
    assert.equal(res.status, 401)
})

test('protected routes without a cookie return 401', async function () {
    var client = makeClient()
    var calls = [
        ['GET', '/board'],
        ['GET', '/board/abc'],
        ['POST', '/board', {}],
        ['PUT', '/board/abc', {}],
        ['DELETE', '/board/abc'],
        ['GET', '/user'],
        ['GET', '/user/abc'],
        ['PUT', '/user/abc', {}],
        ['DELETE', '/user/abc'],
    ]
    for (var call of calls) {
        var res = await client.call(call[0], call[1], call[2])
        assert.equal(res.status, 401, call[0] + ' ' + call[1])
    }
})

test('a forged or broken cookie is 401', async function () {
    var res = await fetch(baseUrl + '/api/board', { headers: { Cookie: 'loginToken=abcdef123' } })
    assert.equal(res.status, 401)
})

test('users: list and get never contain a password', async function () {
    var client = await signupUser('users')
    var res = await client.call('GET', '/user')
    assert.equal(res.status, 200)
    assert.ok(res.data.length >= 2)
    assert.ok(!res.text.includes('"password"'))
    res = await client.call('GET', '/user/' + client.user._id)
    assert.equal(res.status, 200)
    assert.equal(res.data.password, undefined)
    res = await client.call('GET', '/user/not-an-id')
    assert.equal(res.status, 404)
})

test('users: update self only, delete is admin only', async function () {
    var a = await signupUser('upd')
    var b = await signupUser('upd')
    var res = await a.call('PUT', '/user/' + a.user._id, { fullname: 'New Name' })
    assert.equal(res.status, 200)
    assert.equal(res.data.fullname, 'New Name')
    assert.equal(res.data.password, undefined)
    res = await a.call('PUT', '/user/' + b.user._id, { fullname: 'Hacked' })
    assert.equal(res.status, 403)
    res = await a.call('PUT', '/user/' + a.user._id, { fullname: 123 })
    assert.equal(res.status, 400)
    res = await a.call('DELETE', '/user/' + b.user._id)
    assert.equal(res.status, 403)
})

test('board: create, get, list, update, delete', async function () {
    var owner = await signupUser('owner')

    var res = await owner.call('POST', '/board', newBoard({
        _id: 'hack', createdAt: 1, createdBy: { _id: 'x', fullname: 'x' },
    }))
    assert.equal(res.status, 201)
    var board = res.data
    assert.match(board._id, /^[0-9a-f]{24}$/)
    assert.equal(board.createdBy._id, owner.user._id)
    assert.notEqual(board.createdAt, 1)
    assert.equal(board.members.length, 1)
    assert.equal(board.members[0]._id, owner.user._id)

    res = await owner.call('GET', '/board/' + board._id)
    assert.equal(res.status, 200)
    assert.equal(res.data.title, 'My board')

    res = await owner.call('GET', '/board')
    assert.equal(res.status, 200)
    assert.equal(res.data.length, 1)
    assert.deepEqual(Object.keys(res.data[0]).sort(), ['_id', 'createdBy', 'isStarred', 'members', 'style', 'title'])

    var edited = {
        ...board,
        _id: 'ignored',
        createdAt: 5,
        createdBy: { _id: 'someone', fullname: 'else' },
        title: 'Renamed',
        groups: [{ id: 'g1', title: 'Todo', tasks: [{ id: 't1', title: 'Task', dueComplete: true, checklists: [], cover: { color: '', imgUrl: '' }, attachments: [] }] }],
    }
    res = await owner.call('PUT', '/board/' + board._id, edited)
    assert.equal(res.status, 200)
    assert.equal(res.data._id, board._id)
    assert.equal(res.data.createdAt, board.createdAt)
    assert.equal(res.data.createdBy._id, owner.user._id)
    assert.equal(res.data.title, 'Renamed')
    assert.equal(res.data.groups[0].tasks[0].dueComplete, true)

    res = await owner.call('GET', '/board/' + board._id)
    assert.equal(res.data.groups[0].tasks[0].id, 't1')

    res = await owner.call('DELETE', '/board/' + board._id)
    assert.equal(res.status, 200)
    res = await owner.call('GET', '/board/' + board._id)
    assert.equal(res.status, 404)
})

test('board: non-member gets 403 on get, put and delete; list shows only own boards', async function () {
    var owner = await signupUser('own')
    var stranger = await signupUser('str')
    var res = await owner.call('POST', '/board', newBoard())
    var board = res.data

    res = await stranger.call('GET', '/board/' + board._id)
    assert.equal(res.status, 403)
    res = await stranger.call('PUT', '/board/' + board._id, board)
    assert.equal(res.status, 403)
    res = await stranger.call('DELETE', '/board/' + board._id)
    assert.equal(res.status, 403)
    res = await stranger.call('GET', '/board')
    assert.equal(res.data.length, 0)
    res = await owner.call('GET', '/board/' + board._id)
    assert.equal(res.status, 200)
})

test('board: a member who is not the creator can read and edit but not delete', async function () {
    var owner = await signupUser('crt')
    var member = await signupUser('mem')
    var res = await owner.call('POST', '/board', newBoard({
        members: [{ _id: member.user._id, fullname: member.user.fullname, imgUrl: '' }],
    }))
    var board = res.data
    assert.equal(board.members.length, 2)

    res = await member.call('GET', '/board')
    assert.equal(res.data.length, 1)
    res = await member.call('GET', '/board/' + board._id)
    assert.equal(res.status, 200)
    res = await member.call('PUT', '/board/' + board._id, { ...board, title: 'By member' })
    assert.equal(res.status, 200)
    assert.equal(res.data.createdBy._id, owner.user._id)
    res = await member.call('DELETE', '/board/' + board._id)
    assert.equal(res.status, 403)
    res = await owner.call('DELETE', '/board/' + board._id)
    assert.equal(res.status, 200)
})

test('board: invalid or unknown id is 404', async function () {
    var user = await signupUser('ids')
    var ids = ['abc', '123', '{"$ne":1}', '507f1f77bcf86cd799439011', 'aaaaaaaaaaaa']
    for (var id of ids) {
        var res = await user.call('GET', '/board/' + encodeURIComponent(id))
        assert.equal(res.status, 404, id)
        res = await user.call('PUT', '/board/' + encodeURIComponent(id), newBoard())
        assert.equal(res.status, 404, id)
        res = await user.call('DELETE', '/board/' + encodeURIComponent(id))
        assert.equal(res.status, 404, id)
    }
})

test('board: invalid input is 400', async function () {
    var user = await signupUser('bad')
    var res = await user.call('POST', '/board', newBoard())
    var board = res.data

    var badCreate = [
        newBoard({ title: '' }),
        newBoard({ title: { $gt: '' } }),
        newBoard({ groups: 'nope' }),
        newBoard({ members: [{ _id: 5, fullname: 'x' }] }),
        newBoard({ groups: [{ id: 'g', title: 't', tasks: 'x' }] }),
        newBoard({ isStarred: 'yes' }),
        [],
        'text',
    ]
    for (var body of badCreate) {
        res = await user.call('POST', '/board', body)
        assert.equal(res.status, 400, JSON.stringify(body))
    }

    var badUpdate = [
        { ...board, groups: undefined },
        { ...board, labels: {} },
        { ...board, members: null },
        { ...board, title: 42 },
        [],
    ]
    for (body of badUpdate) {
        res = await user.call('PUT', '/board/' + board._id, body)
        assert.equal(res.status, 400, JSON.stringify(body))
    }
})

test('login throttle returns 429 after 10 failed attempts', async function () {
    var client = makeClient()
    for (var i = 0; i < 10; i++) {
        var res = await client.call('POST', '/auth/login', { username: 'throttled', password: 'wrongpass' })
        assert.equal(res.status, 401)
    }
    res = await client.call('POST', '/auth/login', { username: 'throttled', password: 'wrongpass' })
    assert.equal(res.status, 429)
    assert.ok(res.data.err)
    // A different username is not affected
    res = await client.call('POST', '/auth/login', { username: 'roni', password: 'secret123' })
    assert.equal(res.status, 200)
})

test('seed script: refuses when data exists, --reset fills users and boards', async function () {
    var scriptPath = path.join(__dirname, '..', 'scripts', 'seed.js')
    var seedDbName = 'taskflow_seed_' + Date.now()
    var env = { ...process.env, DB_NAME: seedDbName, DEMO_PASSWORD: 'demopass1' }

    var run = spawnSync(process.execPath, [scriptPath], { env: env, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stderr)
    assert.match(run.stdout, /Seeded/)

    run = spawnSync(process.execPath, [scriptPath], { env: env, encoding: 'utf8' })
    assert.notEqual(run.status, 0)
    assert.match(run.stderr, /--reset/)

    run = spawnSync(process.execPath, [scriptPath, '--reset'], { env: env, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stderr)
    assert.ok(run.stdout.includes('Resetting database: ' + seedDbName))

    run = spawnSync(process.execPath, [scriptPath, '--reset'], { env: { ...env, DEMO_PASSWORD: '' }, encoding: 'utf8' })
    assert.notEqual(run.status, 0)
})

test('login throttle is safe for __proto__ and constructor usernames', async function () {
    var client = makeClient()
    for (var name of ['__proto__', 'constructor']) {
        for (var i = 0; i < 10; i++) {
            var res = await client.call('POST', '/auth/login', { username: name, password: 'wrongpass' })
            assert.equal(res.status, 401, name)
        }
        res = await client.call('POST', '/auth/login', { username: name, password: 'wrongpass' })
        assert.equal(res.status, 429, name)
    }
    assert.equal(({}).count, undefined)
    assert.equal(({}).resetAt, undefined)
    // Names that can never exist are plain 401, and a normal user is unaffected
    res = await client.call('POST', '/auth/login', { username: 'x', password: 'wrongpass' })
    assert.equal(res.status, 401)
    res = await client.call('POST', '/auth/login', { username: 'roni', password: 'secret123' })
    assert.equal(res.status, 200)
})

test('board PUT: the creator always stays a member', async function () {
    var owner = await signupUser('keep')
    var other = await signupUser('keep')
    var res = await owner.call('POST', '/board', newBoard())
    var board = res.data

    // Creator removed by a member: undone
    res = await owner.call('PUT', '/board/' + board._id, {
        ...board, members: [{ _id: other.user._id, fullname: 'x', imgUrl: '' }],
    })
    assert.equal(res.status, 200)
    assert.equal(res.data.members[0]._id, owner.user._id)
    assert.equal(res.data.members.length, 2)

    // Empty members keeps the creator
    res = await other.call('PUT', '/board/' + board._id, { ...board, members: [] })
    assert.equal(res.status, 200)
    assert.equal(res.data.members.length, 1)
    assert.equal(res.data.members[0]._id, owner.user._id)
    res = await owner.call('GET', '/board')
    assert.equal(res.data.length, 1)
})

test('board PUT: members must be real users and names come from the db', async function () {
    var owner = await signupUser('real')
    var other = await signupUser('real')
    var res = await owner.call('POST', '/board', newBoard())
    var board = res.data

    res = await owner.call('PUT', '/board/' + board._id, {
        ...board, members: [{ _id: '507f1f77bcf86cd799439011', fullname: 'Ghost' }],
    })
    assert.equal(res.status, 400)
    res = await owner.call('PUT', '/board/' + board._id, {
        ...board, members: [{ _id: 'not-an-id', fullname: 'Ghost' }],
    })
    assert.equal(res.status, 400)

    res = await owner.call('PUT', '/board/' + board._id, {
        ...board, members: [{ _id: other.user._id, fullname: 'Forged Name', imgUrl: 'http://evil' }],
    })
    assert.equal(res.status, 200)
    assert.equal(res.data.members[1].fullname, other.user.fullname)
    assert.equal(res.data.members[1].imgUrl, other.user.imgUrl)

    // Same rule on create
    res = await owner.call('POST', '/board', newBoard({ members: [{ _id: '507f1f77bcf86cd799439011', fullname: 'Ghost' }] }))
    assert.equal(res.status, 400)
})

test('tokens: expired token is 401, deleted user is 401, secret is required outside dev/test', async function () {
    var user = await signupUser('tok')
    var cryptr = new Cryptr('test-secret')
    var payload = { _id: user.user._id, fullname: 'x', isAdmin: false }
    async function callWith(token) {
        var res = await fetch(baseUrl + '/api/board', { headers: { Cookie: 'loginToken=' + token } })
        return res.status
    }
    assert.equal(await callWith(cryptr.encrypt(JSON.stringify({ ...payload, exp: Date.now() + 60000 }))), 200)
    assert.equal(await callWith(cryptr.encrypt(JSON.stringify({ ...payload, exp: Date.now() - 1000 }))), 401)
    assert.equal(await callWith(cryptr.encrypt(JSON.stringify(payload))), 401) // no exp

    // isAdmin in the token is ignored: the db says this user is not an admin
    var forged = cryptr.encrypt(JSON.stringify({ ...payload, isAdmin: true, exp: Date.now() + 60000 }))
    var res = await fetch(baseUrl + '/api/user/' + user.user._id, { method: 'DELETE', headers: { Cookie: 'loginToken=' + forged } })
    assert.equal(res.status, 403)

    // Delete the user directly in the db: the old cookie stops working
    var dbModule = await import('../services/db.service.js')
    var { ObjectId } = await import('mongodb')
    var users = await dbModule.getCollection('user')
    await users.deleteOne({ _id: new ObjectId(user.user._id) })
    var res2 = await user.call('GET', '/board')
    assert.equal(res2.status, 401)

    // No SECRET and NODE_ENV not development/test: refuses to start
    var env = { ...process.env, NODE_ENV: '', SECRET: '' }
    var run = spawnSync(process.execPath, ['-e', "import('./server.js').then(m => m.createApp())"], {
        env: env, encoding: 'utf8', cwd: path.join(__dirname, '..'),
    })
    assert.notEqual(run.status, 0)
    assert.match(run.stderr, /SECRET/)
})

test('signup password limit is in bytes (72)', async function () {
    var client = makeClient()
    var res = await client.call('POST', '/auth/signup', { username: 'bytes1', password: '\u05d0'.repeat(37), fullname: 'x' }) // 74 bytes
    assert.equal(res.status, 400)
    res = await client.call('POST', '/auth/signup', { username: 'bytes1', password: '\u05d0'.repeat(36), fullname: 'x' }) // 72 bytes
    assert.equal(res.status, 201)
})

test('seed --reset is refused in production', function () {
    var scriptPath = path.join(__dirname, '..', 'scripts', 'seed.js')
    var env = { ...process.env, NODE_ENV: 'production', DB_NAME: 'taskflow_seed_prod_check', DEMO_PASSWORD: 'demopass1' }
    var run = spawnSync(process.execPath, [scriptPath, '--reset'], { env: env, encoding: 'utf8' })
    assert.notEqual(run.status, 0)
    assert.match(run.stderr, /production/)
})

test('board PUT: a deleted member user is dropped, a new unknown member is still 400', async function () {
    var owner = await signupUser('del')
    var gone = await signupUser('del')
    var stay = await signupUser('del')
    var res = await owner.call('POST', '/board', newBoard({
        members: [
            { _id: gone.user._id, fullname: 'x' },
            { _id: stay.user._id, fullname: 'x' },
        ],
    }))
    var board = res.data
    assert.equal(board.members.length, 3)

    // Delete the user directly in the db (the board still lists them)
    var dbModule = await import('../services/db.service.js')
    var { ObjectId } = await import('mongodb')
    var users = await dbModule.getCollection('user')
    await users.deleteOne({ _id: new ObjectId(gone.user._id) })

    res = await owner.call('PUT', '/board/' + board._id, { ...board, title: 'Still saves' })
    assert.equal(res.status, 200)
    assert.equal(res.data.members.length, 2)
    assert.ok(!res.data.members.some(function (m) { return m._id === gone.user._id }))

    res = await owner.call('PUT', '/board/' + board._id, {
        ...board, members: [...board.members, { _id: '507f1f77bcf86cd799439011', fullname: 'Ghost' }],
    })
    assert.equal(res.status, 400)
})

test('deleting a user (admin) removes them from all boards', async function () {
    var owner = await signupUser('adm')
    var member = await signupUser('adm')
    var res = await owner.call('POST', '/board', newBoard({ members: [{ _id: member.user._id, fullname: 'x' }] }))
    var board = res.data

    var dbModule = await import('../services/db.service.js')
    var { ObjectId } = await import('mongodb')
    var users = await dbModule.getCollection('user')
    await users.updateOne({ _id: new ObjectId(owner.user._id) }, { $set: { isAdmin: true } })

    res = await owner.call('DELETE', '/user/' + member.user._id)
    assert.equal(res.status, 200)
    res = await owner.call('GET', '/board/' + board._id)
    assert.equal(res.data.members.length, 1)
    assert.equal(res.data.members[0]._id, owner.user._id)
})
