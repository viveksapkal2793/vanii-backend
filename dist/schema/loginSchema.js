"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const loginSchema = zod_1.z.object({
    phone: zod_1.z.string({ message: "Phone number is required" }),
    password: zod_1.z.string({ message: "Password is required" })
});
exports.default = loginSchema;
