import { Router } from "express";
import { registerUserHandler, verifyOTPHandler, resendOTPHandler, loginHandler, sessionHandler, getAllSessions } from "../controllers/user.controller";
import {verificationMiddleware} from "../middlewares/verifyUser"


const router = Router()

router.post("/register",registerUserHandler)
router.post("/verify",verifyOTPHandler)
router.post("/resend-otp",resendOTPHandler)
router.post("/login",loginHandler)


// secureRoutes
router.post("/create-session",verificationMiddleware,sessionHandler)
router.get("/get-sessions",verificationMiddleware,getAllSessions)

export default router