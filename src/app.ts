import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import {rateLimit} from "express-rate-limit"
import ApiError from "./utils/apiError.js"
import { CORS_ORIGIN } from "./constant.js"
import passport from "passport"
import session from "express-session"
import { googleAuthCallbackHandler, googleAuthHandler } from "./controllers/user.controller.js"
import "./auth/passport.js" // Import passport configuration



const limiter = rateLimit({
	windowMs: 15*60*1000, 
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
        origin: function (requestOrigin : any, callback : any) {
          // Allow requests with no origin (like mobile apps or curl requests)
          if (!requestOrigin) return callback(null, true);

          if (origin.indexOf(requestOrigin) !== -1) {
            callback(null, true)
          } else {
            console.log('CORS blocked origin:', requestOrigin, 'Allowed origins:', origin);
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

// const receiver = new WebhookReceiver(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);







// Session configuration for passport
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// In order to use the validator, WebhookReceiver must have access to the raw
// POSTed string (instead of a parsed JSON object). If you are using express
// middleware, ensure that `express.raw` is used for the webhook endpoint

// Store timeout IDs by room name
// export const roomTimeouts = new Map<string, NodeJS.Timeout>();

// app.post('/webhook-endpoint',cors({ 
//   origin: '*', 
//   methods: ['POST'],
//   allowedHeaders: ['Authorization', 'Content-Type']
// }),express.raw({type: 'application/webhook+json'}), async (req, res) => {
//   try {
//     const event = await receiver.receive(req.body, req.get('Authorization'));
//     const roomName = event.room?.name;

//     if (!roomName) {
//       console.error('No room name in event');
//       return res.status(200).json({ success: 'true' });
//     }

//     switch (event.event) {
//       case 'participant_left':
//         // Clear any existing timeout for this room
//         const existingTimeout = roomTimeouts.get(roomName);
//         if (existingTimeout) {
//           clearTimeout(existingTimeout);
//         }

//         // Set new timeout using room's emptyTimeout (10 minutes)
//         const deletionTimeout = setTimeout(async () => {
//           try {
//             await roomService.deleteRoom(roomName);
//             console.log(`Successfully deleted room: ${roomName}`);
//           } catch (error) {
//             console.error(`Error deleting room: ${roomName}. Error:`, error);
//           } finally {
//             roomTimeouts.delete(roomName);
//           }
//         }, 10 * 60 * 1000); // 10 minutes

//         roomTimeouts.set(roomName, deletionTimeout);
//         break;

//       case 'participant_joined':
        
//         const timeoutToClear = roomTimeouts.get(roomName);
//         if (timeoutToClear) {
//           clearTimeout(timeoutToClear);
//           roomTimeouts.delete(roomName);
//         }
//         break;
//     }
//     return res.status(200).json({ success: true });

//   } catch (error) {
//     console.error('Error processing webhook:', error);
//     return res.status(200).json({ success: 'true' });
//   }
// });



app.use(limiter)

app.get("/auth/api/v1/user/google", cors({
    origin: ['https://vanii.ai', 'https://www.vanii.ai', 'http://localhost:3000'],
    methods: ['GET'],
    credentials: true
}), googleAuthHandler)

app.get("/auth/api/v1/user/google/callback", cors({
    origin: ['https://vanii.ai', 'https://www.vanii.ai', 'http://localhost:3000'],
    methods: ['GET'],
    credentials: true
}), googleAuthCallbackHandler)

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
import paymentRouter from "./routes/payment.routes.js"
import feedbackRouter from "./routes/feedbackRoutes.js"
import sessionRouter from "./routes/session.routes.js"

app.use("/auth/api/v1/user",userRouter)
app.use("/auth/api/v1/health-check",healthRouter)
app.use("/auth/api/v1/livekit",liveKitRouter)
app.use("/auth/api/v1/payment",paymentRouter)
app.use("/auth/api/v1/feedback", feedbackRouter)
app.use("/auth/api/v1/sessions", sessionRouter)





export {app}
