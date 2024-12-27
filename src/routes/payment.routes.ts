import { Router } from "express";
import { verificationMiddleware } from "../middlewares/verifyUser.js";
import { createTransaction, verifyPayment } from "../controllers/payment.controller.js";



const paymentRouter = Router()


paymentRouter.post("/create-payment",verificationMiddleware,createTransaction)
paymentRouter.post("/verify-payment",verificationMiddleware,verifyPayment)

export default paymentRouter