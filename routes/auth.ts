import express from "express"
import {login,register} from "../controller/admin-auth"
import {brute_prevent,login_require } from "../middleware/auth"
import path from "path"
const router = express.Router()

router.post("/admin-login",login)

router.post("/admin-res",register)



// "/login router ต่้องมี /"
//ต้องมี middleware นี่สำคัญ ***
//1.express.json() 2.express.urlencoded({extended:true})
//res.json() userไปแล้ว functionไม่จบถ้าไม่ return
//npx nodemon
// nodemon --exec


module.exports = router