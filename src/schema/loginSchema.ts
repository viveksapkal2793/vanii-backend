import {z} from "zod"


const loginSchema = z.object({
    email: z.string().email("Please provide a valid mail address"),
    password : z.string({message : "Password is required"})
});

export default loginSchema