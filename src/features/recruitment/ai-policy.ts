import { expectedRecommendation } from "@/features/recruitment/validation";
import { z } from "zod";

const screeningResultSchema = z.object({
  score: z.number().int().min(0).max(100),
  summary: z.string().trim().min(20).max(1_000),
  strengths: z.array(z.string().trim().min(1).max(300)).max(8),
  gaps: z.array(z.string().trim().min(1).max(300)).max(8),
  recommendation: z.enum(["SHORTLIST", "REVIEW", "REJECT"]),
});

export type ScreeningResult = z.infer<typeof screeningResultSchema>;

export function parseAdvice(responseText:string){
  let result: unknown;
  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error("The AI screener returned invalid JSON.");
  }
  const parsed = screeningResultSchema.safeParse(result);
  if (!parsed.success) throw new Error("The AI screener returned an invalid result.");
  if (parsed.data.recommendation !== expectedRecommendation(parsed.data.score)) {
    throw new Error("Inconsistent screening score and recommendation. Manual review required.");
  }
  return parsed.data;
}

export function reviewStatus(advice:ScreeningResult) {
  return advice.recommendation==="SHORTLIST" ? "SHORTLISTED" : "IN_REVIEW";
}
export function minimize(text:string) {
  return text.slice(0,3000).replace(/\S+@\S+|https?:\/\/\S+|\+?\d[\d ()-]{6,}\d/gi,"[removed]");
}
export function allowance(max:number){
  let used=0;
  return ()=>Number.isSafeInteger(max)&&max>0&&max<=1000&&++used<=max;
}
