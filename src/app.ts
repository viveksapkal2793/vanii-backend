import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import dotenv from "dotenv"
import {rateLimit} from "express-rate-limit"
import ApiError from "./utils/apiError"
dotenv.config({path : "./.env"})


const limiter = rateLimit({
	windowMs: 15*60 * 1000, 
	limit: 100, 
	standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	// store: ... , // Redis, Memcached, etc. See below.
    message : new ApiError(400,"Rate limit excedded"),
    statusCode : 400
})

const origins = process.env.CORS_ORIGIN

let origin : string | string[] = '*'

if(origins) {
    origin = origins.split(',')
}

console.log(origins)
console.log(origin)

const app = express()
app.use(limiter)

app.use(cors(
    {
        origin : origin,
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
