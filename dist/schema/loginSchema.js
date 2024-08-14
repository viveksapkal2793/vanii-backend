"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email("Please provide a valid mail address"),
    password: zod_1.z.string({ message: "Password is required" })
});
exports.default = loginSchema;
