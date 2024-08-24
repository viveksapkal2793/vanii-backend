import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import dotenv from "dotenv"
dotenv.config({path : "./.env"})

const app = express()

console.log(process.env.CORS_ORIGIN)

app.use(cors(
    {
        origin : process.env.CORS_ORIGIN,
        credentials : true
    }
))

app.options('*', cors({
  origin: process.env.CORS_ORIGIN,
}));


app.use(
    express.json({
        limit : "16kb"
    })
)

app.use(
    express.urlencoded({extended : true , limit : "16kb"})
)

app.use(
    express.static("public")
)

app.use(cookieParser())

import userRouter from "./routes/user.routes";
import healthRouter from "./routes/health.routes"

app.use("/api/v1/user",userRouter)
app.use("/api/v1/health-check",healthRouter)


export {app}
