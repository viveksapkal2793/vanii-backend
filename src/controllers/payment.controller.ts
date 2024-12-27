import Razorpay from "razorpay"
import { Request, Response } from "express";
import ApiResponse from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils.js";
import { User } from "../models/user.Schema.js";
import { RAZORPAY_ID, RAZORPAY_SECRET } from "../constant.js";

const razorpay = new Razorpay({
    key_id: RAZORPAY_ID,
    key_secret: RAZORPAY_SECRET,
  });



export const createTransaction = async (req: Request, res: Response) => {
    try {
      const { amount } = req.body;
      
      if (!amount) {
        return res.status(400).json(
          new ApiResponse(400, {}, "Amount is required.")
        );
      }
  
      const options = {
        amount: amount * 100, // amount in smallest currency unit
        currency: "INR",
        receipt: `order_${Date.now()}`,
        notes: {
          orderType: "default"
        }
      };
  
      const order = await razorpay.orders.create(options);
      
      return res.status(200).json(
        new ApiResponse(200, { order }, "Order created successfully")
      );
  
    } catch (error) {
      return res.status(500).json(
        new ApiError(500, "Error from server")
      );
    }
}


export const verifyPayment = async (req: Request, res: Response) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json(
                new ApiResponse(400, {}, "Missing required payment details.")
            );
        }

        const secret = process.env.RAZORPAY_SECRET;
        if (!secret) {
            console.error("Razorpay secret key is not configured");
            return res.status(500).json(
                new ApiError(500, "Internal server error")
            );
        }

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);

        if (!isValidSignature) {
            return res.status(400).json(
                new ApiResponse(400, {}, "Payment failed. If any amount is debited from your account, it will be credited within 3-4 days.")
            );
        }

        const updateUser = await User.updateOne(
            { _id: req.user._id },
            { isPremium: true }
        );

        if (updateUser.matchedCount === 0) {
            return res.status(404).json(
                new ApiResponse(404, {}, "User not found.")
            );
        }

        // Payment success response
        return res.status(200).json(
            new ApiResponse(200, {}, "Payment successful.")
        );

    } catch (error) {
        // Log error and send generic error response
        console.error("Error verifying payment:", error);
        return res.status(500).json(
            new ApiError(500, "Error verifying payment")
        );
    }
};




  
  