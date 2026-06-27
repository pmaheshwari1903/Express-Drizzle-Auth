import express from "express";
import type { Express } from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { authenticationMiddleware } from "./modules/auth/auth.middleware.js";

export function createApplication() : Express {
    const app = express()


    // Middleware
    app.use(express.json())
    app.use(authenticationMiddleware())


    // routes

    app.get('/',(req, res) => {
        return res.json({
            message: 'Hello Everything working fine'
        })
    })

    app.use('/auth', authRouter)

    return app
}