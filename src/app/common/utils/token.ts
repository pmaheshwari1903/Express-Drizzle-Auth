import JWT from 'jsonwebtoken'

export interface UserTokenPayload{
    id: string
}

export function createUserToken(payload: UserTokenPayload){
    return JWT.sign(payload,process.env.JWT_TOKEN_SECRET!)
}

export function verifyUserToken(token: string){
    try {
        return JWT.verify(token,process.env.JWT_TOKEN_SECRET!) as UserTokenPayload
    } catch (error) {
        return null
    }
}