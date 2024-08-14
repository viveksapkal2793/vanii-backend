import {z} from "zod"


const registrationDataSchema = z.object({
    fullname: z.string({ message: "Username is required" }),
    email : z.string({message : "Email is required"}),
    phone: z.string({ message: "Phone number is required" }),
    password : z.string().min(6,"Password should be of atleast 6 characters")
});

export default registrationDataSchema