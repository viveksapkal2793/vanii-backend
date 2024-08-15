import { Router } from "express";
import { Request, Response } from "express";


const router = Router()



router.get("/",(req : Request , res : Response) => {
    return res.status(200).send("Server is healthy")
})

export default router