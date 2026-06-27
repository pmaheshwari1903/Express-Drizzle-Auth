import {Request, Response} from 'express'
import { signInPayloadModel, signUpPayloadModel, userProfilePayloadModel } from './auth.models.js'
import { db } from '../../../db/index.js'
import { usersTable } from '../../../db/schema.js'
import { eq } from 'drizzle-orm'
import {randomBytes, createHmac} from 'node:crypto'
import { create } from 'node:domain'
import { createUserToken, UserTokenPayload } from '../../common/utils/token.js'



class AuthenticationController{
    public async signUp(req : Request, res: Response){
        const validationResult = await signUpPayloadModel.safeParseAsync(req.body)
        if(validationResult.error) throw res.status(400).json({
            message : 'body Validation Failed',
            error : validationResult.error.issues
        })

        const {firstName, lastName, email, password} = validationResult.data

        const userEmailResult = await db.select().from(usersTable).where(eq(usersTable.email, email))

        if(userEmailResult.length > 0) throw res.status(400).json({
            error: 'User Already Exists'
        })

        const salt = randomBytes(32).toString('hex')
        const hashed = createHmac('sha256',salt).update(password).digest('hex')

        const result = await db.insert(usersTable).values({
            firstName,
            lastName,
            email,
            password : hashed,
            salt,
        }).returning({id: usersTable.id})

        // const insertedUser = result?.[0]

        return res.status(201).json({
            message : "User has been created successfully!",
            data : {id : result?.[0]}
        })
    }

    public async signIn(req : Request, res: Response){
        const validationResult = await signInPayloadModel.safeParseAsync(req.body)
        if(validationResult.error) return res.status(400).json({
            message : 'body Validation Failed',
            error : validationResult.error.issues
        })
        const {email, password} = validationResult.data
        
        const users = await db.select().from(usersTable).where(eq(usersTable.email, email))
        const user = users[0]
        if(!user) return res.status(404).json({
            message: "User Not Found"
        })

        const salt = user.salt
        if(!salt || !user.password) return res.status(401).json({
            message: "Invalid credentials"
        })

        const hashed = createHmac('sha256', salt).update(password).digest('hex')

        if(user.password !== hashed) return res.status(401).json({
            message: "Invalid credentials"
        })

        const token = createUserToken({id : user.id})

        return res.status(200).json({
            message: "Signed in successfully",
            data : {token}
        })
    }

    public async userProfile(req: Request, res: Response){
        //@ts-ignore
        const {id} = req.user! as UserTokenPayload

        const [user] = await db.select().from(usersTable).where(eq(usersTable.id,id))

        return res.json({
            firstName : user?.firstName,
            lastName : user?.lastName,
            email : user?.email
        })
    }
}

export default AuthenticationController