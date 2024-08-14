"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const verifyUser_1 = require("../middlewares/verifyUser");
const router = (0, express_1.Router)();
router.post("/register", user_controller_1.registerUserHandler);
router.post("/verify", user_controller_1.verifyOTPHandler);
router.post("/resend-otp", user_controller_1.resendOTPHandler);
router.post("/login", user_controller_1.loginHandler);
// secureRoutes
router.post("/create-session", verifyUser_1.verificationMiddleware, user_controller_1.sessionHandler);
router.post("/logout", verifyUser_1.verificationMiddleware, user_controller_1.logoutHandler);
router.get("/get-sessions", verifyUser_1.verificationMiddleware, user_controller_1.getAllSessions);
router.get("/get-user", verifyUser_1.verificationMiddleware, user_controller_1.getUserProfile);
exports.default = router;
