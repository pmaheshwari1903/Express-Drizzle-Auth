import {z} from 'zod'

export const signUpPayloadModel = z.object({
    firstName : z.string().min(2).max(50),
    lastName : z.string().nullable().optional(),
    email : z.email(),
    password : z.string().min(8)
})

export const signInPayloadModel = z.object({
    email : z.email(),
    password : z.string().min(8)
})

export const userProfilePayloadModel = z.object({
    firstName : z.string().min(2).max(50),
    lastName : z.string().nullable().optional(),
    email : z.email(),
})