"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const registrationDataSchema = zod_1.z.object({
    fullname: zod_1.z.string({ message: "Username is required" }),
    email: zod_1.z.string({ message: "Email is required" }),
    phone: zod_1.z.string({ message: "Phone number is required" }),
    password: zod_1.z.string().min(6, "Password should be of atleast 6 characters")
});
exports.default = registrationDataSchema;
