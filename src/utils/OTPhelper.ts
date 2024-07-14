import dotenv from "dotenv"


dotenv.config({ path: "../../.env" });



// Headers for OTP API requests
const headers: HeadersInit = {
    'clientId': process.env.OTPLESS_CLIENT_ID,
    'clientSecret': process.env.OTPLESS_CLIENT_SECRET,
    'Content-Type': 'application/json'
};

interface RequestData {
    phoneNumber: string;
    orderId?: string;
    hash?: string;
    otpLength: number;
    channel: string;
    expiry: number;
}

// Helper function to send OTP
const sendOTP = async (phone: string) => {
    const url: string = 'https://auth.otpless.app/auth/otp/v1/send';
    const data: RequestData = {
        phoneNumber: phone,
        otpLength: 6,
        channel: 'WHATSAPP',
        expiry: 600
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(data)
        });

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error in sendOTP:', error);
        throw error;
    }
};

// Helper function to verify OTP
const verifyOTP = async (phone: string, otp: string, orderId: string) => {
    const url = 'https://auth.otpless.app/auth/otp/v1/verify';
    const body = JSON.stringify({
        orderId: orderId,
        otp: otp,
        phoneNumber: phone
    });
    const requestOptions: RequestInit = {
        method: 'POST',
        headers: headers,
        body: body
    };

    try {
        const response = await fetch(url, requestOptions);
        if (!response.ok) {
            throw new Error("Error in verify code");
        }
        const data = await response.json();
        return data;
    } catch (error: any) {
        console.error('Error in verifyCode:', error);
        throw new Error(error.message);
    }
};

// Helper function to resend OTP
const resendOTP = async (orderId: string) => {
    const url: string = 'https://auth.otpless.app/auth/otp/v1/resend';
    const data = { orderId };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(data)
        });

        const result = await response.json();
        return [response.status, result];
    } catch (error: any) {
        console.error('Error in resendOTP:', error.message);
        throw new Error('Error in resendOTP');
    }
};

export {sendOTP,verifyOTP,resendOTP}