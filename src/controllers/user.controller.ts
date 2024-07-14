import { User } from "../models/user.Schema";
import { Request, Response } from "express";
import ApiResponse from "../utils/apiResponse";
import ApiError from "../utils/apiError";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import registrationDataSchema from "../schema/registerSchema";
import verifyOTPSchema from "../schema/verifyUserSchema";
import loginSchema from "../schema/loginSchema";
import jwt from "jsonwebtoken";
import { sendOTP, verifyOTP, resendOTP } from "../utils/OTPhelper";



// Function to generate access and refresh tokens
const generateToken = async (userId: mongoose.Types.ObjectId) => {
    try {
        const user = await User.findById(userId);
        if (!user) return null;
        const accessToken = user.generateAccessToken();
        return accessToken;
    } catch (error) {
        console.error("Error while generating token:", error);
        throw new Error("Error while generating token");
    }
};

// Function to handle user registration
const registerUserHandler = async (req: Request, res: Response) => {
    try {
        const body = req.body;
        const validate = registrationDataSchema.safeParse(body);
        // console.log(validate.error?.message)
        if (!validate.success) {
            return res.status(400).json(new ApiError(400, JSON.parse(validate.error.message)[0].message));
        }

        const { username, phone, password } = body;
        const hashedPassword = await bcrypt.hash(password, 10);
        let existingUser = await User.findOne({ phone })?.select("-password");

        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(400).json(new ApiError(400, "User already exists"));
            } else {
                existingUser.username = username;
                existingUser.password = hashedPassword;
                await existingUser.save({ validateBeforeSave: false });
            }
        } else {
            const newUser = await User.create({
                username,
                phone,
                password: hashedPassword
            });
            existingUser = await User.findById(newUser._id).select("-password");
        }

        const { orderId } = await sendOTP(phone);
        if (!orderId) {
            return res.status(500).json(new ApiError(500, "Error from backend side"));
        }

        return res.status(200).json(new ApiResponse(200, { userDetails: existingUser, orderId }, "User registered but not verified"));
    } catch (error: any) {
        console.error("Error in register user:", error.message);
        return res.status(500).json(new ApiError(500, "Error from backend"));
    }
};

// Function to handle user verification
const verifyOTPHandler = async (req: Request, res: Response) => {
    try {
        const body = req.body;
        const validate = verifyOTPSchema.safeParse(body);

        if (!validate.success) {
            return res.status(400).json(new ApiError(400, JSON.parse(validate.error.message)[0].message));
        }

        const { phone, OTP, orderId } = body;
        const { isOTPVerified, reason } = await verifyOTP(phone, OTP, orderId);
        
        if (!isOTPVerified) {
            return res.status(400).json(new ApiResponse(400, { isOTPVerified }, reason));
        }

        const user = await User.findOneAndUpdate(
            { phone },
            { isVerified: true },
            { new: true }
        )?.select("-password -refreshToken -sessions");
        const accessToken = user?.generateAccessToken()
        return res.status(200).cookie("AccessToken",accessToken).json(new ApiResponse(200, { isOTPVerified, userDetails: user }, "User verification successfull"));
    } catch (error: any) {
        console.log("Error during OTP verification:", error.message);
        return res.status(500).json(new ApiError(500, "Error from backend"));
    }
};

// Function to handle resending OTP
const resendOTPHandler = async (req: Request, res: Response) => {
    try {
        const { orderId }: { orderId: string } = req.body;

        if (!orderId) {
            return res.status(400).json(new ApiError(400, 'orderId is required'));
        }

        const [response, result] = await resendOTP(orderId);

        if (response === 400) {
            return res.status(400).json(new ApiResponse(400, {}, result.message));
        }

        if (response !== 400 && response !== 200) {
            throw new Error("Error in resend OTP");
        }

        return res.status(200).json(new ApiResponse(200, { orderId: result.orderId }, 'OTP resent successfully'));
    } catch (error: any) {
        console.error('Error in resendOTPHandler:', error.message);
        return res.status(500).json(new ApiError(500, 'Error from backend'));
    }
};


const loginHandler = async (req : Request , res : Response) => {
    try {
        const body = req.body
        const validate = loginSchema.safeParse(body)
        if(!validate.success){
            return res.status(400).json(
                new ApiError(400,validate.error.message)
            )
        }
        const {phone,password} = body
        const user = await User.findOne({
            phone
        })
        if(!user || !user.isVerified){
            return res.status(400).json(
                new ApiError(400,"User does not exist")
            ) 
        }
        try {
            await bcrypt.compare(password,user.password)
        } catch (error) {
            console.log(error)
            return res.status(400).json(
                new ApiError(400,"Incorrect password entered")
            )  
        }
        const accessToken = await generateToken(user._id)
        const returnUser = await User.findById(user._id).select("-password")
        res.status(200).cookie("AccessToken",accessToken).json(
            new ApiResponse(200,returnUser,"User logged in successfully")
        )
        
    } catch (error : any) {
        console.log("Error in loggingHandler " + error.message)
        return res.status(400).json(
            new ApiError(500,"Error from backend")
        ) 
    }
}


const sessionHandler = async (req: Request, res: Response) => {
    try {
            const user = req.user
            const sessionId = user._id + Date.now()

            user.sessions.push({ sessionId: sessionId });
            await user.save();

            return res.status(200).json(
                new ApiResponse(200, {sessionId} , "Session created successfully")
            );

        } 
    catch (error: any) {
        console.log("Error in sessionHandler:", error.message);
        return res.status(500).json(
            new ApiError(500, "Error from backend", error.message)
        );
    }
};

const getAllSessions = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(403).json(
                new ApiError(403, "User not authenticated")
            );
        }

        const sessions = user.sessions;

        return res.status(200).json(
            new ApiResponse(200, { sessions }, "Sessions retrieved successfully")
        );
    } catch (error: any) {
        console.log("Error in getAllSessions:", error.message);
        return res.status(500).json(
            new ApiError(500, "Error from backend", error.message)
        );
    }
};



export { registerUserHandler, verifyOTPHandler, resendOTPHandler , loginHandler, sessionHandler, getAllSessions };
