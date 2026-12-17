import { z } from "zod";

export const jobStatusValues = ["DRAFT", "PUBLISHED", "CLOSED", "ARCHIVED"] as const;
export const employmentTypeValues = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "TEMPORARY",
  "INTERNSHIP",
] as const;
export const workplaceTypeValues = ["ON_SITE", "HYBRID", "REMOTE"] as const;
export const applicationStatusValues = [
  "APPLIED",
  "SCREENING",
  "NEW",
  "IN_REVIEW",
  "SHORTLISTED",
  "INTERVIEW",
  "INTERVIEW_APPROVED",
  "INTERVIEW_REJECTED",
  "OFFER",
  "HIRED",
  "REJECTED",
  "WITHDRAWN",
] as const;

export const candidateRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  password: z.string().min(12).max(128),
});

export const candidateRegistrationFormSchema = candidateRegistrationSchema.extend({
  confirmPassword: z.string().min(12).max(128),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});

export const candidateApplicationSchema = z.object({
  jobId: z.string().uuid(),
  coverLetter: z.string().trim().min(50).max(2_000),
  answers: z.object({
    interest: z.string().trim().min(20).max(1_000),
    experience: z.string().trim().min(20).max(1_000),
    salaryRange: z.string().trim().min(2).max(200),
  }),
  consent: z.literal("accepted"),
});

export function expectedRecommendation(score: number) {
  return score >= 80 ? "SHORTLIST" : score >= 60 ? "REVIEW" : "REJECT";
}

export const hrActionSchema = z.object({
  token: z.string().regex(/^[0-9a-f]{64}$/i),
  action: z.enum(["approve", "reject"]),
});

export const jobFormSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().max(140).optional().or(z.literal("")),
  department: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(120),
  salaryRange: z.string().trim().max(100).optional().or(z.literal("")),
  employmentType: z.enum(employmentTypeValues),
  workplaceType: z.enum(workplaceTypeValues),
  summary: z.string().trim().min(20).max(280),
  description: z.string().trim().min(40).max(12_000),
  responsibilities: z.string().trim().min(20).max(8_000),
  requirements: z.string().trim().min(20).max(8_000),
  closingAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  status: z.enum(jobStatusValues),
});

export const applicationFormSchema = z.object({
  candidateName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  coverLetter: z.string().trim().min(30).max(5_000),
  consent: z.literal("accepted"),
});

export const applicationStatusSchema = z.object({
  applicationId: z.string().uuid(),
  status: z.enum(applicationStatusValues),
  note: z.string().trim().max(2_000).optional().or(z.literal("")),
});

export const jobIdSchema = z.string().uuid();
