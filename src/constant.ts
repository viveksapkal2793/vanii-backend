import dotenv from "dotenv"

dotenv.config({path : "./.env"})


const DB_NAME = "VaniiWeb"
const CORS_ORIGIN="*"
const PORT=4000
const MONGODB_URI="mongodb+srv://vanii123ai:jqerC5xnhiWCoKpG@vanii0.9iaqxbk.mongodb.net/?retryWrites=true&w=majority&appName=Vanii0"
const ACCESS_TOKEN_SECRET="bhavesh"
const ACCESS_TOKEN_EXPIRY="1d"
const OTPLESS_CLIENT_ID="0LHOPDMJEGT2Z5MIS3X7QFIUFI6TICCQ"
const OTPLESS_CLIENT_SECRET="9bq0nn1kzp1yt1plud3szouifj61yi9e"
const NODE_ENV="production"
const OPENAI_API_KEY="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"
const LIVEKIT_URL="wss://vanii-490yrzvm.livekit.cloud"
const LIVEKIT_API_KEY="APIvJy7PJhPZkDn"
const LIVEKIT_API_SECRET="qP20hlvTlSL5Q0WvMKz92bUvByUpYwJ0ma9YGGiUFxN"

export {DB_NAME,CORS_ORIGIN,PORT,MONGODB_URI,ACCESS_TOKEN_EXPIRY,ACCESS_TOKEN_SECRET,OTPLESS_CLIENT_ID,OTPLESS_CLIENT_SECRET,NODE_ENV,OPENAI_API_KEY,LIVEKIT_API_KEY,LIVEKIT_API_SECRET,LIVEKIT_URL}