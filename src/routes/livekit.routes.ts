import { Router } from "express";
import { verificationMiddleware } from "../middlewares/verifyUser.js";
import { requestRoom } from "../controllers/livekit.controller.js";

const router = Router()



// secured routes
router.get("/create-room",verificationMiddleware,requestRoom)



export default router


