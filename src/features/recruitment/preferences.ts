import { draftProfile } from "./profile";
import { z } from "zod";

export const draftSchema = z.object({
  profile: draftProfile.optional(),
  coverLetter: z.string().max(2000),
  answers: z.object({
    interest: z.string().max(1000),
    experience: z.string().max(1000),
    salaryRange: z.string().max(200),
  }),
});

export const preferenceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("save"), jobId: z.string().uuid(), enabled: z.boolean() }),
  z.object({ kind: z.literal("draft"), jobId: z.string().uuid(), draft: draftSchema }),
  z.object({ kind: z.literal("alerts"), enabled: z.boolean(), locale: z.enum(["en","sw","fr"]) }),
]);

export type CareerPreference = z.infer<typeof preferenceSchema>;
export type Draft = z.infer<typeof draftSchema>;
