import type { Request, Response, NextFunction } from 'express'
import { verifyUserToken } from '../../common/utils/token.js';
import { db } from '../../../db/index.js';
import { usersTable } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export function authenticationMiddleware() {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            let token: string | undefined;
            if (req.headers.authorization?.startsWith('Bearer')) {
                token = req.headers.authorization.split(" ")[1]
            }
            if (!token) throw res.status(401).json({
                error: "Missing Authentication Token"
            })

            const decoded = verifyUserToken(token)
            if (!decoded) return res.status(401).json({ error: 'Invalid Authentication Token' })

            const [user] = await db.select().from(usersTable).where(eq(usersTable.id, decoded.id))
            if (!user) return res.status(401).json({ error: 'User not found' });

            (req as any).user = user
            next()
        } catch (error) {
            return res.status(401).json({
                error: "Invalid or expired token",
            });
        }
    }
}


export function restrictToAuthenticatedUser(){
    return async (req: Request, res: Response, next: NextFunction) => {
        //@ts-ignore
        if(!req.user) return res.status(401).json({
            error : "Authentication Required"
        })
        return next()
    }
}