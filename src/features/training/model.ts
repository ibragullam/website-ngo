import {z} from "zod";

export const photos=[
 "/newsletters/july-october-2026/photo-23-1.webp",
 "/newsletters/quarter-one-2026/photo-5-2.webp",
 "/newsletters/july-october-2026/photo-1-1.webp",
 "/newsletters/july-october-2026/photo-26-2.webp"
];
export const languages=["en","sw","fr"] as const;
export const icons=["Savings","Chain","Enterprise","Finance","Training","Growth","Community","Market"] as const;
const field=(max:number)=>z.string().trim().min(1).max(max);
const content=z.object({title:field(120),summary:field(350),detail:field(1600),alt:field(200)});
export const schema=z.object({
 id:z.enum(["savings","value-chain","enterprise","finance"]),icon:z.enum(icons),
 photo:z.string().refine(s=>photos.includes(s)||/^\/uploads\/cms\/[\w-]+\.(webp|png|jpe?g)$/i.test(s)),
 order:z.coerce.number().int().min(1).max(999),en:content,sw:content,fr:content
});
export type Module=z.infer<typeof schema>;
export const record=z.object({draft:schema,live:schema.nullable(),status:z.enum(["Published","Draft","Unpublished"])});
export type TrainingRecord=z.infer<typeof record>;
