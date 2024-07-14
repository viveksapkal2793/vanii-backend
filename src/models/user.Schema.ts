import mongoose, { Document, Schema } from "mongoose";
import jwt from "jsonwebtoken";

interface Session {
    sessionId: string;
}

interface UserInterface extends Document {
    _id : mongoose.Types.ObjectId
    username: string;
    phone: string;
    isVerified: boolean;
    sessions: Session[];
    password : string;
    generateAccessToken: () => string;
}

const userSchema = new Schema<UserInterface>({
    username: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true,
        unique: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    password : {
        type : String,
        required : true
    },
    sessions: {
        type: [{
            sessionId: {
                type: String,
                required: true
            }
        }],
        default: []
    }
}, { timestamps: true });

userSchema.methods.generateAccessToken = function() {
    try {
        const accessToken = jwt.sign(
            {
                _id: this._id,
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: process.env.ACCESS_TOKEN_EXPIRY
            });
        return accessToken;
    } catch (error) {
        console.log(error);
        throw new Error("Error while generating access token");
    }
}




export const User = mongoose.model<UserInterface>("User", userSchema)

