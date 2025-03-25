declare namespace NodeJS {
    interface ProcessEnv {
        CORS_ORIGIN: string;
        PORT: number;
        MONGODB_URI: string;
        ACCESS_TOKEN_SECRET: string;
        ACCESS_TOKEN_EXPIRY: string;
        OTPLESS_CLIENT_ID: string;
        OTPLESS_CLIENT_SECRET: string;
        NODE_ENV : string;
        LIVEKIT_URL : string;
        LIVEKIT_API_KEY : string;
        LIVEKIT_API_SECRET : string;
        RAZORPAY_SECRET: string;
        RAZORPAY_ID: string;

        GOOGLE_CLIENT_ID: string
        GOOGLE_CLIENT_SECRET: string
        LIVEKIT_URL_CLASS: string;
        LIVEKIT_API_KEY_CLASS: string;
        LIVEKIT_API_SECRET_CLASS: string;
        SESSION_SECRET: string;
        CALLBACK_URL: string;
    }
}






