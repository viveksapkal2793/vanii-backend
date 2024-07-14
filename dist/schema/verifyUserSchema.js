"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const verifyOTPSchema = zod_1.z.object({
    phone: zod_1.z.string({ message: "Phone number is required" }),
    OTP: zod_1.z.string().length(6, "OTP should of length 6"),
    orderId: zod_1.z.string()
});
exports.default = verifyOTPSchema;
