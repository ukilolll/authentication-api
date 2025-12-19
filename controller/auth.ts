import  {client} from "../model" 
import {Request,Response} from "express"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import {createTransport } from "nodemailer"
import {QueryResult} from "mysql2"
const secret_key:string = "f3l;3.d;ddddf?sfds"

function hash(password:string,salt:string):string{
return crypto.pbkdf2Sync(password,salt,1000,16,'sha512')
.toString('hex')
}

function password_correct(password:string,hashedpassword:string):boolean{
return hashedpassword ===  hash(password,secret_key)
}

function password_illegel(password:string):boolean{
let ex:boolean = true
if(password.length < 8 ) return true
for(let ch of password){
    if((ch>="a" && ch<="z")||(ch>="A" && ch <="Z")) ex=false
    if(ch === " ") return true
}
return ex
}

export function bad_request(res:Response,text:string,status:number=400){
    res.status(status).json({massage:text,success:false})
}

export async function login(req:Request,res:Response){
    try{
    const {username , password} = req.body
    if(!username || !password)
        return bad_request(res,"username or password incorrect")
    let q1:string = "select * from user_auth where username = ?"
    let raw_result1  = await client.execute(q1,[username])
    let result1:any = raw_result1[0] 
    if(username !== result1[0].username ||
    !password_correct(password,result1[0].password))
        return bad_request(res,"incorrect username or password")
    const token = jwt.sign({userid:result1[0].id,role:result1[0].role},
            "secret", { expiresIn: "24h" })
    res.cookie("token",token,{
            maxAge:1000*60*24,
            secure: true,
            httpOnly: true,
        })
    return res.status(200).json({text:"login success",success:true})
    }
    catch(error:any){
        console.log(error)
        bad_request(res,error.message,300)
    }
}


export async function register(req:Request,res:Response){
    try{
    let {username , password ,email} = req.body
    if(!password || !username || !email)
        return bad_request(res,"incomplete imformation")
    if(password_illegel(password))
        return bad_request(res,"password illegel") 
    let q1:string ="select username from user_auth where username = ?"
    let raw_result1 = await client.query(q1,[username])
    let result1:any = raw_result1[0]
    if(result1.length === 1)
        return bad_request(res,"this username already exit")
    let q2:string = "insert into user_auth(username,password,email,role) values(?,?,?,?)"
    await client.query(q2,[username,hash(password,secret_key),email,"user"])
    return res.status(200).json({text:"login success",success:true})
    }
    catch(error:any){
        console.log(error)
        bad_request(res,error.message,300)
    }
}

export async function get_otp(req:Request,res:Response){
    let {email} = req.body
    if(!email) 
        return bad_request(res,"incomplete imformation")
    let q1:string = "select email from user_auth where email = ?"
    let raw_result1 =  await client.query(q1,[email]) 
    let result1:any =  raw_result1[0]
    if(!(email === result1[0].email))
        return bad_request(res,"incorrect email")
    const otp:number = Math.floor((Math.random()*1000000))
    var transport = createTransport({
        service: 'gmail',
        auth:{
            user:"ukikillme@gmail.com",
            pass:"0938546666gm"
        }
    })
    var mailform = {
        from: 'ukikillme@gmail.com',
        to: 'peerawit.av@ku.th',
        subject: 'chagepassword',
        text: 'otp is '+ otp.toString()
      }
    await transport.sendMail(mailform)
      
}

export async function chagepassword(req:Request,res:Response){
    try{
    let  {password,userid} = req.body
    let hash_password = hash(password,secret_key)
    let q1 = "update user_auth set password = ? where id = ?"
    await client.query(q1,[hash_password ,userid])
    return res.status(200).json({massage:"success",result:true})
    }
    catch(error:any){
        console.log(error)
        bad_request(res,error.massage,300)
    }
}
export async function  delete_accout(req:Request,res:Response){
    try{
        let {userid } = req.body
        let q1:string = "delete from user_auth where id = ?"
        await client.query(q1,[userid])
        res.status(200).json({massage:"success",result:true})
    }
    catch(err:any){
        console.log(err)
        bad_request(res,err.massage,300)
    }
}

