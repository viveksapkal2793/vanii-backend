import { Router } from "express";
import { registerUserHandler, verifyOTPHandler, resendOTPHandler, loginHandler, sessionHandler, getAllSessions, getUserProfile, logoutHandler, forgotPassword,postReview, postOnboarding, googleAuthHandler, googleAuthCallbackHandler } from "../controllers/user.controller.js";
import {verificationMiddleware} from "../middlewares/verifyUser.js"



const router = Router()

router.post("/register",registerUserHandler)
router.post("/verify",verifyOTPHandler)
router.post("/resend-otp",resendOTPHandler)
router.post("/login",loginHandler)
router.post("/forgot-password",forgotPassword)
// Initiates Google OAuth authentication
router.get("/google", googleAuthHandler);

// Handles the callback after Google has authenticated the user
router.get("/google/callback", googleAuthCallbackHandler);



// secureRoutes
router.post("/create-session",verificationMiddleware,sessionHandler)
router.post("/logout",verificationMiddleware,logoutHandler)
router.get("/get-sessions",verificationMiddleware,getAllSessions)
router.get("/get-user",verificationMiddleware,getUserProfile)
router.post("/post-review",verificationMiddleware,postReview)
router.post("/post-onboarding",verificationMiddleware, postOnboarding)


export default router