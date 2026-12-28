// Development without a hosted MongoDB: starts an in-memory MongoDB,
// fills it with the demo data and starts the server on port 3030.
//   DEMO_PASSWORD=xxxxxx npm run dev:memory
// All data is lost when the server stops. Never use this in deployment.
import path from 'path'
import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'
import { MongoMemoryServer } from 'mongodb-memory-server'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function main() {
    var mongo = await MongoMemoryServer.create()
    process.env.MONGO_URL = mongo.getUri()
    process.env.NODE_ENV = 'development'

    // Same seed script as for a real database
    var seed = spawnSync('node', [path.join(__dirname, 'seed.js')], { env: process.env, stdio: 'inherit' })
    if (seed.status !== 0) throw new Error('Seeding failed')

    var { createApp } = await import('../server.js')
    var port = process.env.PORT || 3030
    createApp().listen(port, function () {
        console.log('In-memory dev server on http://localhost:' + port + ' (data is lost on exit)')
    })
}

main().catch(function (err) {
    console.error(err.message)
    process.exit(1)
})
