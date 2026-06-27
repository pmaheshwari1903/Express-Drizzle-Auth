import express from 'express'
import AuthenticationController from './auth.controller.js'
const authenticationController = new AuthenticationController()

export const authRouter = express.Router()


authRouter.post("/sign-up", authenticationController.signUp.bind(authenticationController))
authRouter.post("/sign-in", authenticationController.signIn.bind(authenticationController))