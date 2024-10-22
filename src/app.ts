import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import {rateLimit} from "express-rate-limit"
import ApiError from "./utils/apiError.js"
import { CORS_ORIGIN } from "./constant.js"
import {WebhookEvent} from "./livekit/types.js"
import { deleteRoom } from "./livekit/configure.js"
import {WebhookReceiver,Room} from "livekit-server-sdk"
import { LIVEKIT_API_KEY, LIVEKIT_API_SECRET } from "./constant.js"



const limiter = rateLimit({
	windowMs: 15*60 * 1000, 
	limit: 100, 
	standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	// store: ... , // Redis, Memcached, etc. See below.
    message : new ApiError(400,"Rate limit excedded"),
    statusCode : 400
})

const origins = CORS_ORIGIN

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
  origin: CORS_ORIGIN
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

import userRouter from "./routes/user.routes.js";
import healthRouter from "./routes/health.routes.js"
import liveKitRouter from "./routes/livekit.routes.js"

app.use("/api/v1/user",userRouter)
app.use("/api/v1/health-check",healthRouter)
app.use("/api/v1/livekit",liveKitRouter)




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
