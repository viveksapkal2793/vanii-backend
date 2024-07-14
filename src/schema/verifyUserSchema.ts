import {z} from "zod"








const verifyOTPSchema = z.object({
    phone : z.string({message : "Phone number is required"}),
    OTP : z.string().length(6,"OTP should of length 6"),
    orderId : z.string()
})

export default verifyOTPSchema