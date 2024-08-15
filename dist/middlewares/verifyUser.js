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
exports.verificationMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_Schema_1 = require("../models/user.Schema");
const apiError_1 = __importDefault(require("../utils/apiError"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: "../../.env" });
const verificationMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const authorizationHeader = req.headers['authorization'] || req.cookies.AccessToken || "";
        if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
            return res.status(403).json(new apiError_1.default(403, "Authorization header is missing or invalid"));
        }
        const token = authorizationHeader.split(' ')[1];
        console.log(token);
        const decoded = jsonwebtoken_1.default.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const userId = decoded._id;
        const user = yield user_Schema_1.User.findById(userId);
        if (!user) {
            return res.status(403).json(new apiError_1.default(403, "User does not exist."));
        }
        req.user = user;
        next();
    }
    catch (error) {
        console.error("Error in verificationMiddleware: " + error.message);
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json(new apiError_1.default(401, "Invalid token"));
        }
        else if (error.name === 'TokenExpiredError') {
            return res.status(401).json(new apiError_1.default(401, "Token has expired"));
        }
        return res.status(500).json(new apiError_1.default(500, "Internal server error"));
    }
});
exports.verificationMiddleware = verificationMiddleware;
