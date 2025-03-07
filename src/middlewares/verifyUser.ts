import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.Schema.js';
import ApiError from '../utils/apiError.js';
import dotenv from "dotenv"
import { ACCESS_TOKEN_SECRET } from '../constant.js';


dotenv.config({ path: "../../.env" });

const verificationMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authorizationHeader = req.headers['authorization'] || req.cookies.AccessToken || "";
    
        if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
            return res.status(403).json(
                new ApiError(403, "Authorization header is missing or invalid")
            );
        }
        
        const token = authorizationHeader.split(' ')[1];
        // console.log(token)
        const decoded: any = jwt.verify(token,ACCESS_TOKEN_SECRET);
        const userId = decoded._id;
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(403).json(
                new ApiError(403, "User does not exist.")
            );
        }
        req.user = user
        next();
    } catch (error: any) {
        console.error("Error in verificationMiddleware: " + error.message);

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json(
                new ApiError(401, "Invalid token")
            );
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json(
                new ApiError(401, "Token has expired")
            );
        }

        return res.status(500).json(
            new ApiError(500, "Internal server error")
        );
    }
};

export { verificationMiddleware };
