import {Request,Response,NextFunction} from "express"
import jwt, { JwtPayload } from "jsonwebtoken"
import { bad_request } from "../controller/auth"

export function brute_prevent(data:{max:number,time:number}){
    const max_request =data.max
    const  reset_collec_time = data.time
    let collec:{ [index: string]:{count:number,data:number} } = {};
    return function (req:Request,res:Response,next:NextFunction){
        let ip = req.ip as string
        if(!collec[ip]){
            collec[ip]={
                count:1,
                data:Date.now()
            }
        return next()
        }
        if(Date.now()-collec[ip].data < reset_collec_time){
            collec[ip].count++
            collec[ip].data=Date.now()
            if(collec[ip].count > max_request){
                console.log(`${ip} is brute forcing ${new Date()}`)
                return res.status(429).send("stop that shit");
            }
        }else{
        collec[ip]={
            count:1,
            data:Date.now()
            }
        }
        return next();
        }
    }

export function login_require(admin_require:boolean=false){
    return function (req:Request,res:Response,next:NextFunction){
    try{
        const token = req.cookies.token 
        if(!token) return bad_request(res,"not foun token")
        const decoded = jwt.verify(token,'secret') as JwtPayload
        if(admin_require && decoded.role !="admin") 
            return bad_request(res,"you can't access this page")
        //ข้อมูลที่ได้({userid:data.id},"secret", { expiresIn: "24h" })
        const currentTimestamp = Math.floor(Date.now() / 1000);
        if(!decoded.exp)
            return bad_request(res,"token ilegal")
        if(decoded.exp<currentTimestamp)
            return bad_request(res,"token expired")
        req.body.userid = decoded.userid;
        return next()
        }
        catch(err:any){
            console.log(err)
            bad_request(res,err.message)
        }
    }

}
