import {Request, Response} from 'express'
import { signUpPayloadModel } from './auth.models.js'
import { db } from '../../../db/index.js'
import { usersTable } from '../../../db/schema.js'
import { eq } from 'drizzle-orm'
import {randomBytes, createHmac} from 'node:crypto'
import { create } from 'node:domain'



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
}

export default AuthenticationController