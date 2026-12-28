import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') }) // does not override env vars that already exist

// `npm run dev` means development (done here so it works on every OS)
if (!process.env.NODE_ENV && process.env.npm_lifecycle_event === 'dev') process.env.NODE_ENV = 'development'

import { authRoutes } from './api/auth/auth.routes.js'
import { userRoutes } from './api/user/user.routes.js'
import { boardRoutes } from './api/board/board.routes.js'
import { authService } from './api/auth/auth.service.js'
import { logger } from './services/logger.service.js'

// Builds the express app. Tests call this and listen on a random port.
export function createApp() {
    authService.initCryptr() // in production this throws if SECRET is missing

    var app = express()
    app.use(express.json({ limit: '2mb' }))
    app.use(cookieParser())

    // In production the frontend is served by this server (same origin), so CORS is only for dev
    if (process.env.NODE_ENV !== 'production') {
        app.use(cors({
            origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
            credentials: true,
        }))
    }

    app.use('/api/auth', authRoutes)
    app.use('/api/user', userRoutes)
    app.use('/api/board', boardRoutes)
    app.use('/api', function (req, res) {
        res.status(404).send({ err: 'Not found' })
    })

    if (process.env.NODE_ENV === 'production') {
        var distPath = path.join(__dirname, '..', 'dist')
        app.use(express.static(distPath))
        // Any other GET goes to the React app (client-side routing)
        app.get('/{*splat}', function (req, res) {
            res.sendFile(path.join(distPath, 'index.html'))
        })
    }

    // Error handler: services throw errors that carry a status
    app.use(function (err, req, res, next) {
        var status = err.status || 500
        if (status === 500) logger.error(err)
        res.status(status).send({ err: status === 500 ? 'Server error' : err.message })
    })

    return app
}

// Start listening only when this file is run directly (node server.js), not when tests import it
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    var port = process.env.PORT || 3030
    createApp().listen(port, function () {
        logger.info('Server is running on port: ' + port)
    })
}
