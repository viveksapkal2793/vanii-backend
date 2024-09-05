import { z } from "zod";

const onboardingSchema = z.object({
  nativeLanguage: z.string().optional(),
  languageLevel: z.string().optional(),
  goal: z.string().optional(),
  purpose: z.string().optional(),
  timeToBeDedicated: z.string().optional(),
  learningPace: z.string().optional(),
  challengingAspect: z.string().optional(),
  preferredPracticingWay: z.string().optional(),
  additionalText: z.string().optional()
});

export default onboardingSchema;

// Infer the TypeScript type from the schema
export type OnboardingType = z.infer<typeof onboardingSchema>;