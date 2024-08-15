import mongoose, { Document, Schema } from "mongoose";
import jwt from "jsonwebtoken";

interface UserInterface extends Document {
    _id: mongoose.Types.ObjectId;
    fullname: string;
    email: string;
    phone: string;
    isVerified: boolean;
    password: string;
    voice : string;
    generateAccessToken: () => string;
}

const userSchema = new Schema<UserInterface>({
    fullname: {
        type: String,
        required: true
    },
    email: {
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
    password: {
        type: String,
        required: true
    },
    voice : {
        type : String,
        required : true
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

export const User = mongoose.model<UserInterface>("User", userSchema);


interface SessionInterface extends Document {
    user: mongoose.Types.ObjectId;
}

const sessionSchema = new Schema<SessionInterface>({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

export const Session = mongoose.model<SessionInterface>("Session", sessionSchema);