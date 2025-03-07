import {z} from "zod"


const classRoomSchema = z.object({
    standard : z.number({message : "It should be a number"}),
    subject : z.string({message : "It should be a string"}),
    chapter : z.string({message : "It should be a string"})
});

export default classRoomSchema