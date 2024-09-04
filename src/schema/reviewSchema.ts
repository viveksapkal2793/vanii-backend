import {z} from "zod"


const reviewSchema = z.object({
    overallExperience: z.number().min(1, { message: "Overall Experience must be at least 1" }).max(10, { message: "Overall Experience must be at most 10" }),
    aiUnderstanding: z.number().min(1, { message: "AI Understanding must be at least 1" }).max(10, { message: "AI Understanding must be at most 10" }),
    responseQuality: z.number().min(1, { message: "Response Quality must be at least 1" }).max(10, { message: "Response Quality must be at most 10" }),
    conversationQuality: z.number().min(1, { message: "Conversation Quality must be at least 1" }).max(10, { message: "Conversation Quality must be at most 10" }),
    review: z.string().optional()
  });

export default reviewSchema