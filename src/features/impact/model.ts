import {z} from "zod";

export const icons=["Users","Projects","Value","Wallet","Map","Target","Growth","Heart"] as const;
export const ids=["members","projects","value","cost","regions"] as const;
export const bases=["","Actual","Target","Budgeted","Joining fee"] as const;
export const copy={
 en:["Our Impact at a Glance","Empowering Communities. Creating Lasting Change.","Explore Our Impact","Actual","Target","Budgeted","Joining fee"],
 sw:["Matokeo Yetu kwa Muhtasari","Tunawezesha jamii. Tunaleta mabadiliko ya kudumu.","Chunguza Matokeo Yetu","Halisi","Lengo","Bajeti","Ada ya kujiunga"],
 fr:["Notre impact en chiffres","Renforcer les communautés. Créer un changement durable.","Découvrir notre impact","Réel","Objectif","Budgété","Frais d’adhésion"]
};
const title=z.string().trim().min(1).max(85);
const description=z.string().trim().max(240);
export const metric=z.object({
 id:z.enum(ids), en:title,sw:title,fr:title, enText:description,swText:description,frText:description,
 value:z.coerce.number().finite().min(0).max(999999999999).multipleOf(0.01),
 currency:z.enum(["","$","USD","TZS","EUR","GBP","KES"]),basis:z.enum(bases),
 prefix:z.string().trim().max(10),suffix:z.string().trim().max(10),period:z.string().trim().max(50),
 order:z.coerce.number().int().min(0).max(999),icon:z.enum(icons),
 animate:z.boolean(),duration:z.coerce.number().int().min(1500).max(2000),home:z.boolean()
});
export type Metric=z.infer<typeof metric>;
export const publishable=(m:Metric)=>m.id!=="cost"||!!(m.basis&&m.currency&&m.currency!=="$");
export const recordSchema=z.object({draft:metric,live:metric.nullable(),status:z.enum(["Published","Draft","Unpublished"])});
export type Entry=z.infer<typeof recordSchema>;
export const layoutSchema=z.object({enabled:z.boolean(),position:z.enum(["After hero","Before news","Before contact"])});
export type Layout=z.infer<typeof layoutSchema>;
