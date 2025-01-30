import { Router } from "express";
import { verificationMiddleware } from "../middlewares/verifyUser.js";
import { requestRoom,requestDemoRoom,deleteDemoRoom } from "../controllers/livekit.controller.js";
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
router.get("/create-demo-room",limiter,requestDemoRoom)
router.get("/delete-room",deleteDemoRoom)




export default router


