import mysql from "mysql2"

export const client = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"root161616",
    database:"fullstack"
}).promise()

