"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserProfile = exports.getAllSessions = exports.sessionHandler = exports.logoutHandler = exports.loginHandler = exports.resendOTPHandler = exports.verifyOTPHandler = exports.registerUserHandler = void 0;
const user_Schema_1 = require("../models/user.Schema");
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const apiError_1 = __importDefault(require("../utils/apiError"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const registerSchema_1 = __importDefault(require("../schema/registerSchema"));
const verifyUserSchema_1 = __importDefault(require("../schema/verifyUserSchema"));
const loginSchema_1 = __importDefault(require("../schema/loginSchema"));
const OTPhelper_1 = require("../utils/OTPhelper");
// Function to generate access and refresh tokens
const generateToken = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_Schema_1.User.findById(userId);
        if (!user)
            return null;
        const accessToken = user.generateAccessToken();
        return accessToken;
    }
    catch (error) {
        console.error("Error while generating token:", error);
        throw new Error("Error while generating token");
    }
});
// Function to handle user registration
const registerUserHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const body = req.body;
        const validate = registerSchema_1.default.safeParse(body);
        // console.log(validate.error?.message)
        if (!validate.success) {
            return res.status(400).json(new apiError_1.default(400, JSON.parse(validate.error.message)[0].message));
        }
        const { fullname, email, phone, password } = body;
        const hashedPassword = yield bcryptjs_1.default.hash(password, 10);
        let existingUser = yield ((_a = user_Schema_1.User.findOne({ phone })) === null || _a === void 0 ? void 0 : _a.select("-password"));
        const options = ["Deepgram", "Cartesia"];
        const voice = options[Math.floor(Math.random() * options.length)];
        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(400).json(new apiError_1.default(400, "User already exists"));
            }
            else {
                existingUser.fullname = fullname;
                existingUser.email = email;
                existingUser.password = hashedPassword;
                existingUser.voice = voice;
                yield existingUser.save({ validateBeforeSave: false });
            }
        }
        else {
            const newUser = yield user_Schema_1.User.create({
                fullname,
                email,
                phone,
                password: hashedPassword,
                voice
            });
            existingUser = yield user_Schema_1.User.findById(newUser._id).select("-password");
        }
        const { orderId } = yield (0, OTPhelper_1.sendOTP)(phone);
        if (!orderId) {
            return res.status(500).json(new apiError_1.default(500, "Error from backend side"));
        }
        return res.status(200).json(new apiResponse_1.default(200, { userDetails: existingUser, orderId }, "User registered but not verified"));
    }
    catch (error) {
        console.error("Error in register user:", error.message);
        return res.status(500).json(new apiError_1.default(500, "Error from backend"));
    }
});
exports.registerUserHandler = registerUserHandler;
// Function to handle user verification
const verifyOTPHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    try {
        const body = req.body;
        const validate = verifyUserSchema_1.default.safeParse(body);
        if (!validate.success) {
            return res.status(400).json(new apiError_1.default(400, JSON.parse(validate.error.message)[0].message));
        }
        const { phone, OTP, orderId } = body;
        const { isOTPVerified, reason } = yield (0, OTPhelper_1.verifyOTP)(phone, OTP, orderId);
        if (!isOTPVerified) {
            return res.status(400).json(new apiResponse_1.default(400, { isOTPVerified }, reason));
        }
        const user = yield ((_b = user_Schema_1.User.findOneAndUpdate({ phone }, { isVerified: true }, { new: true })) === null || _b === void 0 ? void 0 : _b.select("-password -refreshToken -sessions"));
        const accessToken = user === null || user === void 0 ? void 0 : user.generateAccessToken();
        return res.status(200).cookie("AccessToken", `Bearer ${accessToken}`, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        }).json(new apiResponse_1.default(200, { isOTPVerified, userDetails: user }, "User verification successfull"));
    }
    catch (error) {
        console.log("Error during OTP verification:", error.message);
        return res.status(500).json(new apiError_1.default(500, "Error from backend"));
    }
});
exports.verifyOTPHandler = verifyOTPHandler;
// Function to handle resending OTP
const resendOTPHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { orderId } = req.body;
        if (!orderId) {
            return res.status(400).json(new apiError_1.default(400, 'orderId is required'));
        }
        const [response, result] = yield (0, OTPhelper_1.resendOTP)(orderId);
        if (response === 400) {
            return res.status(400).json(new apiResponse_1.default(400, {}, result.message));
        }
        if (response !== 400 && response !== 200) {
            throw new Error("Error in resend OTP");
        }
        return res.status(200).json(new apiResponse_1.default(200, { orderId: result.orderId }, 'OTP resent successfully'));
    }
    catch (error) {
        console.error('Error in resendOTPHandler:', error.message);
        return res.status(500).json(new apiError_1.default(500, 'Error from backend'));
    }
});
exports.resendOTPHandler = resendOTPHandler;
const loginHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const body = req.body;
        const validate = loginSchema_1.default.safeParse(body);
        if (!validate.success) {
            return res.status(400).json(new apiError_1.default(400, validate.error.message));
        }
        const { email, password } = body;
        const user = yield user_Schema_1.User.findOne({
            email
        });
        if (!user || !user.isVerified) {
            return res.status(400).json(new apiError_1.default(400, "User does not exist"));
        }
        try {
            yield bcryptjs_1.default.compare(password, user.password);
        }
        catch (error) {
            console.log(error);
            return res.status(400).json(new apiError_1.default(400, "Incorrect password entered"));
        }
        const accessToken = yield generateToken(user._id);
        const returnUser = yield user_Schema_1.User.findById(user._id).select("-password");
        res.status(200)
            .cookie("AccessToken", `Bearer ${accessToken}`, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        })
            .json(new apiResponse_1.default(200, returnUser, "User logged in successfully"));
    }
    catch (error) {
        console.log("Error in loggingHandler " + error.message);
        return res.status(500).json(new apiError_1.default(500, "Error from backend"));
    }
});
exports.loginHandler = loginHandler;
const logoutHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        if (!user) {
            return res.status(403).json(new apiError_1.default(403, "User not authenticated"));
        }
        res.cookie('AccessToken', '', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            expires: new Date(0),
            sameSite: 'strict'
        });
        return res.status(200).clearCookie("AccessToken").json(new apiResponse_1.default(200, {}, "User logged out successfully"));
    }
    catch (error) {
        console.error("Error in logout ", error.message);
        return res.status(500).clearCookie("AccessToken").json(new apiResponse_1.default(200, {}, "User logged out successfully"));
    }
});
exports.logoutHandler = logoutHandler;
const getUserProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user_id = yield req.user._id;
        // console.log("User id from getUserProfile")
        // console.log(user_id)
        if (!user_id) {
            return res.status(403).json(new apiError_1.default(403, "User not authenticated"));
        }
        const user = yield user_Schema_1.User.findById(user_id).select("-password");
        return res.status(200).json(new apiResponse_1.default(200, { user }, "User details fetched successfully"));
    }
    catch (error) {
        console.log("Error in getUserProfile " + error.message);
        return res.status(500).json(new apiError_1.default(500, "Error from backend"));
    }
});
exports.getUserProfile = getUserProfile;
const sessionHandler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const session = user_Schema_1.Session.create({
            user: user._id
        });
        return new apiResponse_1.default(200, { session }, "Session created successfully");
    }
    catch (error) {
        console.log("Error in sessionHandler:", error.message);
        return res.status(500).json(new apiError_1.default(500, "Error from backend", error.message));
    }
});
exports.sessionHandler = sessionHandler;
const getAllSessions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        if (!user) {
            return res.status(403).json(new apiError_1.default(403, "User not authenticated"));
        }
        const sessions = user_Schema_1.Session.find({
            user: user._id
        });
        return res.status(200).json(new apiResponse_1.default(200, { sessions }, "Sessions retrieved successfully"));
    }
    catch (error) {
        console.log("Error in getAllSessions:", error.message);
        return res.status(500).json(new apiError_1.default(500, "Error from backend", error.message));
    }
});
exports.getAllSessions = getAllSessions;
