import mongoose, { Document, Schema } from "mongoose";
import jwt from "jsonwebtoken";



export enum SignUpType {
    PHONE = 'PHONE',
    GOOGLE = 'GOOGLE'
}

export interface UserInterface extends Document {
    _id: mongoose.Types.ObjectId;
    fullname: string;
    phone?: string;
    isVerified: boolean;
    password?: string; 
    voice: string;
    isPremium: boolean;
    signUpType: SignUpType;
    googleId?: string; 
    email?: string;
    isOnBoarded: Boolean;
    generateAccessToken: () => string;
}

const userSchema = new Schema<UserInterface>({
    fullname: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        unique: true,
        sparse: true,
        
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    password: { 
        type: String, 
        required: function() {
            return (this as any).signUpType === SignUpType.PHONE;
        }
    },
    voice : {
        type : String,
        default : "Deepgram"
    },
    isPremium : {
        type : Boolean,
        default : false
    },
    signUpType: { 
        type: String, 
        enum: Object.values(SignUpType), 
        required: true 
    },
    googleId: { 
        type: String, 
        unique: true, 
        sparse: true 
    },
    email: {
        type: String,
        unique: true,
        sparse: true
    },
    isOnBoarded : {
        type : Boolean,
        default : false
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


interface ReviewInterface extends Document {
    user: mongoose.Types.ObjectId;
    overallExperience : number;
    aiUnderstanding : number;
    responseQuality : number;
    conversationQuality : number;
    review : string
}

const reviewSchema = new Schema<ReviewInterface>({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    overallExperience : {
        type : Number,
        required : true
    },
    aiUnderstanding : {
        type : Number,
        required : true
    },
    responseQuality : {
        type : Number,
        required : true
    },
    conversationQuality : {
        type : Number,
        required : true
    },
    review : {
        type : String,
        default : ""
    }
})


// const sessionSchema = new Schema<SessionInterface>({
//     user: {
//         type: Schema.Types.ObjectId,
//         ref: 'User',
//         required: true
//     }
// }, { timestamps: true });

interface OnboardingInterface extends Document {
    user: mongoose.Types.ObjectId;
    nativeLanguage?: string;
    languageLevel?: string;
    goal?: string;
    purpose?: string;
    timeToBeDedicated?: string;
    learningPace?: string;
    challengingAspect?: string;
    preferredPracticingWay?: string;
    additionalText?: string;
}

const onboardingSchema = new Schema<OnboardingInterface>({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    nativeLanguage: {
        type: String,
        required: false
    },
    languageLevel: {
        type: String,
        required: false
    },
    goal: {
        type: String,
        required: false
    },
    purpose: {
        type: String,
        required: false
    },
    timeToBeDedicated: {
        type: String,
        required: false
    },
    learningPace: {
        type: String,
        required: false
    },
    challengingAspect: {
        type: String,
        required: false
    },
    preferredPracticingWay: {
        type: String,
        required: false
    },
    additionalText: {
        type: String,
        required: false
    }
}, { timestamps: true });

// export const Session = mongoose.model<SessionInterface>("Session", sessionSchema);
export const Onboarding = mongoose.model<OnboardingInterface>("Onboarding", onboardingSchema);
export const Review = mongoose.model<ReviewInterface>("Review", reviewSchema);