import express from 'express'
import AuthenticationController from './auth.controller.js'
import { authenticationMiddleware, restrictToAuthenticatedUser } from './auth.middleware.js'

const authenticationController = new AuthenticationController()

export const authRouter = express.Router()


authRouter.post("/sign-up", authenticationController.signUp.bind(authenticationController))
authRouter.post("/sign-in", authenticationController.signIn.bind(authenticationController))
authRouter.get("/userProfile", restrictToAuthenticatedUser(), authenticationController.userProfile.bind(authenticationController))