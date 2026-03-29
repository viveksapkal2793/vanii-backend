import { User,Review,Onboarding } from "../models/user.Schema.js";
import { Request, Response, NextFunction } from "express";
import ApiResponse from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import registrationDataSchema from "../schema/registerSchema.js";
import verifyOTPSchema from "../schema/verifyUserSchema.js";
import loginSchema from "../schema/loginSchema.js";
import { sendOTP, verifyOTP, resendOTP } from "../utils/OTPhelper.js";
import reviewSchema from "../schema/reviewSchema.js"
import OnboardingSchema from "../schema/OnboardingSchema.js";
import { NODE_ENV } from "../constant.js";
import { SignUpType } from "../models/user.Schema.js";
import passport from "../auth/passport.js";
import { UserInterface } from "../models/user.Schema.js";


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

        const { fullname, phone, password } = body;
        const hashedPassword = await bcrypt.hash(password, 10);
        let existingUser = await User.findOne({ phone })?.select("-password");
        const options = ["Deepgram","Cartesia"]
        const voice = options[Math.floor(Math.random()*options.length)]
        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(400).json(new ApiError(400, "User already exists"));
            } else {
                existingUser.fullname = fullname;
                existingUser.password = hashedPassword;
                existingUser.voice = voice
                await existingUser.save({ validateBeforeSave: false });
            }
        } else {
            const newUser = await User.create({
                fullname,
                phone,
                password: hashedPassword,
                voice,
                signUpType: SignUpType.PHONE
            });
            existingUser = await User.findById(newUser._id).select("-password");
        }

        // Set user as verified immediately (OTP is mocked in dev)
        const verifiedUser = await User.findOneAndUpdate(
            { phone },
            { isVerified: true },
            { new: true }
        )?.select("-password");

        // Generate and send JWT token in cookie
        const accessToken = verifiedUser?.generateAccessToken();
        
        var orderId = "Otp_5A90E8D31566405781DACB44476E1621"

        return res.status(200).cookie("AccessToken", `Bearer ${accessToken}`, {
            httpOnly: true,
            secure: NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        }).json(new ApiResponse(200, { userDetails: verifiedUser, orderId, accessToken }, "User registered and verified (OTP skipped in dev)"));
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
        var { isOTPVerified, reason } = await verifyOTP(phone, OTP, orderId);
        isOTPVerified=true;
        if (!isOTPVerified) {
            return res.status(400).json(new ApiResponse(400, { isOTPVerified }, reason));
        }

        const user = await User.findOneAndUpdate(
            { phone },
            { isVerified: true },
            { new: true }
        )?.select("-password -refreshToken -sessions");
        const accessToken = user?.generateAccessToken()
        return res.status(200).cookie("AccessToken",`Bearer ${accessToken}`, {
            httpOnly: true,
            secure: NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        }).json(new ApiResponse(200, { isOTPVerified, userDetails: user }, "User verification successfull"));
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
        if(!user || !user.isVerified || !user.password){
            return res.status(400).json(
                new ApiError(400,"User does not exist")
            ) 
        }
        const passres = await bcrypt.compare(password,user.password)
        
        if(!passres){
            return res.status(400).json(
                new ApiError(400,"Incorrect password entered")
            ) 
        }
            
        const accessToken = await generateToken(user._id)
        const returnUser = await User.findById(user._id).select("-password")
        res.status(200)
           .cookie("AccessToken", `Bearer ${accessToken}`, {
               httpOnly: true,
               secure: NODE_ENV === 'production',
               sameSite: 'lax', // Match other cookie settings
               maxAge: 24 * 60 * 60 * 1000, // 1 day
               domain: NODE_ENV === 'production' ? '.vanii.ai' : undefined // Match domain setting
           })
           .json(new ApiResponse(200, returnUser, "User logged in successfully"));
        
    } catch (error : any) {
        console.log("Error in loggingHandler " + error.message)
        return res.status(500).json(
            new ApiError(500,"Error from backend")
        ) 
    }
}


const logoutHandler = async (req : Request , res : Response) => {
    try {
        const user = req.user
        if (!user) {
            return res.status(403).json(
                new ApiError(403, "User not authenticated")
            );
        }
        res.cookie('AccessToken', '', {
            httpOnly: true,
            secure: NODE_ENV === 'production',
            expires: new Date(0),
            sameSite: 'lax', // Match the sameSite setting used when setting the cookie
            domain: NODE_ENV === 'production' ? '.vanii.ai' : undefined // Match the domain setting
        });
        return res.status(200).json(
            new ApiResponse(200,{},"User logged out successfully")
        )
    } catch (error : any) {
        console.error("Error in logout ",error.message)
        return res.status(500)
            .clearCookie("AccessToken", {
                httpOnly: true,
                secure: NODE_ENV === 'production',
                sameSite: 'lax',
                domain: NODE_ENV === 'production' ? '.vanii.ai' : undefined
            })
            .json(new ApiResponse(200,{},"User logged out successfully"))
    }
}



const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { phone, newPassword, sendOTP: shouldSendOTP, orderId : otpId, OTP }: { phone: string; newPassword: string | null; sendOTP: boolean; orderId : string | null; OTP : string } = req.body;
        console.log(req.body)
        if (shouldSendOTP) {
            if (!phone) {
                return res.status(400).json(new ApiError(400, "Phone number is required."));
            }

            const { orderId } = await sendOTP(phone);
            // console.log(orderId)

            if (!orderId) {
                return res.status(500).json(new ApiError(500, "Error from backend side."));
            }

            return res.status(200).json(new ApiResponse(200, { orderId }, "OTP sent successfully."));
        } 

        if (!newPassword) {
            return res.status(400).json(new ApiError(400, "New Password is required."));
        }
        if(!otpId){
            return res.status(400).json(new ApiError(400, "Invalid request"));
        }
        const { isOTPVerified, reason } = await verifyOTP(phone, OTP, otpId);
        
        if (!isOTPVerified) {
            return res.status(400).json(new ApiResponse(400, { isOTPVerified }, reason));
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const updatedUser = await User.updateOne(
            { phone },
            { password: hashedPassword }
        ).select("-password");

        return res.status(200).json(new ApiResponse(200, updatedUser, "Password changed successfully."));
        
    } catch (error) {
        console.error(error);
        return res.status(500).json(new ApiError(500, "Error from backend side."));
    }
};


const getUserProfile = async (req : Request , res: Response) => {
    try {
        const user_id = await req.user._id
        // console.log("User id from getUserProfile")
        // console.log(user_id)
        if (!user_id) {
            return res.status(403).json(
                new ApiError(403, "User not authenticated")
            );
        }
        const user = await User.findById(user_id).select("-password")
        return res.status(200).json(
            new ApiResponse(200,{user},"User details fetched successfully")
        )
    } catch (error : any) {
        console.log("Error in getUserProfile " + error.message)
        return res.status(500).json(
            new ApiError(500,"Error from backend")
        ) 
    }

}






const postReview = async (req: Request, res: Response) => {
    try {
      const body = req.body;
      const validateBody = reviewSchema.safeParse(body);
      console.log(body)
      console.log(validateBody.error)
      if (!validateBody.success) {
        return res.status(400).json(
          new ApiError(400, validateBody.error.issues[0].message)
        );
      }
  
      const user = req.user;
      if (!user || !user._id) {
        return res.status(401).json(
          new ApiError(401, "User not authenticated")
        );
      }
      console.log(user)
      const review = await Review.findOneAndUpdate(
        { user : user },
        { ...validateBody.data },
        { upsert: true, new : true }
      );
      console.log(review)
      return res.status(200).json(
        new ApiResponse(200,{},"Review submitted successfully")
      );
  
    } catch (error) {
      console.error('Error in postReview:', error);
      return res.status(500).json(
        new ApiError(500, "An error occurred while processing your request")
      );
    }
  };

// Suggested code may be subject to a license. Learn more: ~LicenseLog:1821815881.
const postOnboarding = async (req: Request, res: Response) => {
try {
    const body = req.body;

    // Validate the request body against the Zod schema
    const parsedBody = OnboardingSchema.safeParse(body);

    if (!parsedBody.success) {
    // Return the first validation error found by Zod
    return res.status(400).json(
        new ApiError(400, parsedBody.error.issues[0].message)
    );
    }

    const user = req.user;

    if (!user || !user._id) {
    // If the user is not authenticated, return a 401 error
    return res.status(401).json(
        new ApiError(401, "User not authenticated")
    );
    }

    // Check if there's already an onboarding entry for this user
    const existingOnboarding = await Onboarding.findOne({ user: user._id });

    if (existingOnboarding) {
    // If the user already has onboarding data, update it
    const updatedOnboarding = await Onboarding.findOneAndUpdate(
        { user: user._id },
        { ...parsedBody.data }, // Using validated data
        { new: true } // Return the updated document
    );
    if(!user.isOnBoarded) {
        await User.updateOne(
            { _id: user._id }, 
            {
              $set: { isOnBoarded: true }
            }
        );
          
    }
    return res.status(200).json(
        new ApiResponse(200, updatedOnboarding, "Onboarding data updated successfully")
    );
    } else {
    // If no previous onboarding data, create a new entry
    
    const newOnboarding = new Onboarding({
        user: user._id,
        ...parsedBody.data
    });
    
    await newOnboarding.save();
    if(!user.isOnBoarded) {
        await User.updateOne({
            _id : user._id
        },{
            $set : {isOnBoarded : true}
        })
    }
    return res.status(201).json(
        new ApiResponse(201, newOnboarding, "Onboarding data created successfully")
    );
    }

} catch (error) {
    console.error("Error in onboardUser:", error);
    return res.status(500).json(
    new ApiError(500, "An error occurred while processing your request")
    );
}
};


const uploadResume = async (req : Request, res : Response) => {
    try {
        const file = req.file
    } catch (error) {
        
    }
}

const googleAuthHandler = passport.authenticate("google", {
    scope: ["profile", "email"],
    session: true
  });
  
  
const googleAuthCallbackHandler = (
    req: Request,
    res: Response,
    next: NextFunction
    ) => {
    passport.authenticate(
        'google',
        (
        err: Error | null,
        user: UserInterface | false,
        ) => {
        if (err) {
            console.log("Error in Google Auth:", err)
            return res.redirect("https://vanii.ai/login?error=auth_failed")
        }
        if (!user) {
            console.log("No user returned from Google Auth")
            return res.redirect("https://vanii.ai/login?error=no_user")
        }

        // Log the user in using passport session
        req.logIn(user, (loginErr) => {
            if (loginErr) {
                console.log("Error logging in user:", loginErr)
                return res.redirect("https://vanii.ai/login?error=login_failed")
            }

            // Generate access token and set cookie
            const accessToken = user.generateAccessToken();
            res.cookie("AccessToken", `Bearer ${accessToken}`, {
                httpOnly: true,
                secure: NODE_ENV === 'production',
                sameSite: 'lax', // Changed from 'strict' to 'lax' for cross-site redirects
                maxAge: 24 * 60 * 60 * 1000, // 1 day
                domain: NODE_ENV === 'production' ? '.vanii.ai' : undefined
            });

            // Redirect based on onboarding status
            if(!user.isOnBoarded) {
                return res.redirect("https://vanii.ai/onboarding");
            }
            return res.redirect("https://vanii.ai");
        });
        }
    )(req, res, next);
};

export { registerUserHandler, verifyOTPHandler, resendOTPHandler , loginHandler, logoutHandler, getUserProfile, forgotPassword, postReview, postOnboarding, googleAuthHandler, googleAuthCallbackHandler };
