import  {client} from "../model" 
import {Request,Response} from "express"
import crypto from "crypto"
import jwt from "jsonwebtoken"
const secret_key:string = "f3l;3.d;ddddf?sfds"

function password_illegel(password:string):boolean{
    let ex:boolean = true
    if(password.length < 8 ) return true
    for(let ch of password){
        if((ch>="a" && ch<="z")||(ch>="A" && ch <="Z")) ex=false
        if(ch === " ") return true
    }
    return ex
    }

function hash(password:string,salt:string):string{
return crypto.pbkdf2Sync(password,salt,1000,16,'sha512')
.toString('hex')
}

function password_correct(password:string,hashedpassword:string):boolean{
return hashedpassword ===  hash(password,secret_key)
}


export function bad_request(res:Response,text:string,status:number=400){
    res.status(status).json({message:text,success:false})
}

export async function login(req:Request,res:Response){
    try{
    const {username , password} = req.body
    if(!username || !password)
        return bad_request(res,"username or password incorrect")
    let q1:string = "select * from user_auth where username = ?"
    let raw_result1  = await client.execute(q1,[username])
    let result1:any = raw_result1[0] 
    if(result1.length === 0)
        return  bad_request(res,"incorrect username or password!")
    if( !password_correct(password,result1[0].password))
        return bad_request(res,"incorrect username or password")
    const token = jwt.sign({userid:result1[0].id,role:result1[0].role},
            "secret", { expiresIn: "24h" })
    res.cookie("token",token,{
            maxAge:1000*60*24,
            secure: true,
            httpOnly: true,
        })
    return res.status(200).json({message:"login success",success:true})
    }
    catch(error:any){
        console.log(error)
        bad_request(res,error.message,300)
    }
}

export async function register(req:Request,res:Response){
    try{
    let {username , password } = req.body
    if(!password || !username )
        return bad_request(res,"incomplete imformation")
    if(password_illegel(password))
        return bad_request(res,"password illegel") 
    let q1:string ="select username from user_auth where username = ?"
    let raw_result1 = await client.query(q1,[username])
    let result1:any = raw_result1[0]
    if(result1.length !== 0)
        return bad_request(res,"this username already exit")
    let q2:string = "insert into user_auth(username,password) values(?,?)"
    await client.query(q2,[username,hash(password,secret_key)])
    return res.status(200).json({message:"login success",success:true})
    }
    catch(error:any){
        console.log(error)
        bad_request(res,error.message,300)
    }
}
