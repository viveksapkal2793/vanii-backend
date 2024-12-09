import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import {rateLimit} from "express-rate-limit"
import ApiError from "./utils/apiError.js"
import { CORS_ORIGIN } from "./constant.js"
import { deleteRoom } from "./livekit/configure.js"
import {WebhookReceiver} from "livekit-server-sdk"
import { LIVEKIT_API_KEY, LIVEKIT_API_SECRET } from "./constant.js"



const limiter = rateLimit({
	windowMs: 15*60 * 1000, 
	limit: 100, 
	standardHeaders: 'draft-7', 
	legacyHeaders: false, 
    message : new ApiError(400,"Rate limit excedded"),
    statusCode : 400
})

const origins = CORS_ORIGIN

let origin : string | string[] = '*'

let corsOptions

if(origins !== '*') {
    origin = origins.split(',')
    corsOptions = {
        origin: function (origin : any, callback : any) {
          if (origins.indexOf(origin) !== -1) {
            callback(null, true)
          } else {
            callback(new Error('Not allowed by CORS'))
          }
        },
        credentials: true
    }
}

if(!corsOptions){
    corsOptions = {
        origin : "*",
        credentials : true
    }
}

console.log(origins)
// console.log(origin)
console.log(corsOptions)

const app = express()
app.use(limiter)

app.use(cors(corsOptions))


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

import userRouter from "./routes/user.routes.js";
import healthRouter from "./routes/health.routes.js"
import liveKitRouter from "./routes/livekit.routes.js"

app.use("/auth/api/v1/user",userRouter)
app.use("/auth/api/v1/health-check",healthRouter)
app.use("/auth/api/v1/livekit",liveKitRouter)




const receiver = new WebhookReceiver(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);

// In order to use the validator, WebhookReceiver must have access to the raw
// POSTed string (instead of a parsed JSON object). If you are using express
// middleware, ensure that `express.raw` is used for the webhook endpoint

app.use(express.raw({type: 'application/webhook+json'}));
app.post('/webhook-endpoint', async (req, res) => {
  // Event is a WebhookEvent object
  const event : any = await receiver.receive(req.body, req.get('Authorization'));
  if(event.event == 'participant_left'){
        console.log("Deleting room")
        await deleteRoom(event.room,300)
  }
});

export {app}
