import express from "express"
import http from "http"
import {Server} from "socket.io"
import cors from "cors"
import {readdirSync} from "fs"
import path from "path"
import cookieparser from "cookie-parser"

const post:number = 3000
const app = express()
const server = http.createServer(app)
const io = new Server(server)


app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieparser())
app.use(cors({
    origin: "http://127.0.0.1:5500", // Allow this origin
    credentials: true // Allow credentials (cookies, authorization headers, TLS client certificates)
}));


app.use((req,res,next)=>{
    console.log(req.ip,req.method,req.url)
    console.log(req.body)
    console.log(req.cookies)
    return next()
})


readdirSync(path.join(__dirname,"routes"))
.map((r)=>app.use(require(path.join(__dirname,"routes",r))))

server.listen(post,()=>{
    console.log('http://127.0.0.1:3000/')

})
