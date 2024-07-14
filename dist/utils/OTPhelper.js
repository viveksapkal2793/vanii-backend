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
exports.resendOTP = exports.verifyOTP = exports.sendOTP = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: "../../.env" });
// Headers for OTP API requests
const headers = {
    'clientId': process.env.OTPLESS_CLIENT_ID,
    'clientSecret': process.env.OTPLESS_CLIENT_SECRET,
    'Content-Type': 'application/json'
};
// Helper function to send OTP
const sendOTP = (phone) => __awaiter(void 0, void 0, void 0, function* () {
    const url = 'https://auth.otpless.app/auth/otp/v1/send';
    const data = {
        phoneNumber: phone,
        otpLength: 6,
        channel: 'WHATSAPP',
        expiry: 600
    };
    try {
        const response = yield fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(data)
        });
        const result = yield response.json();
        return result;
    }
    catch (error) {
        console.error('Error in sendOTP:', error);
        throw error;
    }
});
exports.sendOTP = sendOTP;
// Helper function to verify OTP
const verifyOTP = (phone, otp, orderId) => __awaiter(void 0, void 0, void 0, function* () {
    const url = 'https://auth.otpless.app/auth/otp/v1/verify';
    const body = JSON.stringify({
        orderId: orderId,
        otp: otp,
        phoneNumber: phone
    });
    const requestOptions = {
        method: 'POST',
        headers: headers,
        body: body
    };
    try {
        const response = yield fetch(url, requestOptions);
        if (!response.ok) {
            throw new Error("Error in verify code");
        }
        const data = yield response.json();
        return data;
    }
    catch (error) {
        console.error('Error in verifyCode:', error);
        throw new Error(error.message);
    }
});
exports.verifyOTP = verifyOTP;
// Helper function to resend OTP
const resendOTP = (orderId) => __awaiter(void 0, void 0, void 0, function* () {
    const url = 'https://auth.otpless.app/auth/otp/v1/resend';
    const data = { orderId };
    try {
        const response = yield fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(data)
        });
        const result = yield response.json();
        return [response.status, result];
    }
    catch (error) {
        console.error('Error in resendOTP:', error.message);
        throw new Error('Error in resendOTP');
    }
});
exports.resendOTP = resendOTP;
