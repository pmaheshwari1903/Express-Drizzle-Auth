import {createServer} from 'node:http'
import { createApplication } from './app/index.js'

async function main(){
    try {
        const server = createServer(createApplication())
        const PORT : number = process.env.PORT ? +process.env.PORT : 8080
        
        server.listen(PORT, () => {
            console.log(`Http server is running on PORT ${PORT}`)
        })
    } catch (error) {
        console.log(`Error Starting http Server`)
        throw error
    }
}


main()