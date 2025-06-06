import { Router } from "express";
import { verificationMiddleware } from "../middlewares/verifyUser.js";
import { requestRoom,requestRoomForClass, joinRoom } from "../controllers/livekit.controller.js";
import rateLimit from "express-rate-limit";
import ApiError from "../utils/apiError.js";

const router = Router()


const limiter = rateLimit({
	windowMs: 24*60*60*1000, 
	limit: 1, 
	standardHeaders: 'draft-7', 
	legacyHeaders: false, 
    message : new ApiError(400,"Trail limit excedded"),
    statusCode : 400
})

// secured routes
router.get("/create-room",verificationMiddleware,requestRoom)
router.post("/create-room",verificationMiddleware,requestRoom) // Support POST for continue session
// router.get("/create-demo-room",limiter,requestDemoRoom)
// router.get("/delete-room",deleteDemoRoom)
// router.get("/delete-room",verificationMiddleware,deleteDemoRoom)
router.post("/create-study-room",verificationMiddleware,requestRoomForClass)
router.post("/join-room",verificationMiddleware,joinRoom)




export default router


