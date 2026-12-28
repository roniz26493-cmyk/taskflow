import { MongoClient } from 'mongodb'
import { logger } from './logger.service.js'

var client = null
var dbPromise = null

// Connects once and reuses the same connection (singleton).
// The env vars are read here (not at import time) so tests can set them first.
export function getDb() {
    if (!dbPromise) dbPromise = _connect()
    return dbPromise
}

export async function getCollection(name) {
    var db = await getDb()
    return db.collection(name)
}

export async function closeDb() {
    if (client) await client.close()
    client = null
    dbPromise = null
}

async function _connect() {
    try {
        var url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017'
        var dbName = process.env.DB_NAME || 'taskflow_db'
        client = new MongoClient(url)
        await client.connect()
        var db = client.db(dbName)
        // Usernames must be unique, even if two signups arrive at the same moment
        await db.collection('user').createIndex({ username: 1 }, { unique: true })
        await db.collection('board').createIndex({ 'members._id': 1 })
        return db
    } catch (err) {
        dbPromise = null
        logger.error('Cannot connect to the database', err)
        throw err
    }
}
