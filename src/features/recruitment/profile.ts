import { z } from "zod";

export const labels = {
  firstName: ["First name","Jina la kwanza","Prénom"],
  lastName: ["Last name","Jina la mwisho","Nom"],
  email: ["Email","Barua pepe","E-mail"],
  middleName: ["Middle name","Jina la kati","Deuxième prénom"],
  phone: ["Phone","Simu","Téléphone"],
  address: ["Address","Anwani","Adresse"],
  nationality: ["Nationality","Uraia","Nationalité"],
  birthCountry: ["Country of birth","Nchi ya kuzaliwa","Pays de naissance"],
  birthDate: ["Date of birth","Tarehe ya kuzaliwa","Date de naissance"],
  education: ["Education","Elimu","Formation"],
  employed: ["Are you currently employed?","Je, umeajiriwa sasa?","Occupez-vous un emploi actuellement ?"],
  currentOrganisation: ["Current organisation","Shirika la sasa","Organisation actuelle"],
  currentPosition: ["Current position held","Cheo cha sasa","Poste actuel"],
  currentFrom: ["Current position · From","Kazi ya sasa · Kuanzia","Poste actuel · Du"],
  currentTo: ["Current position · To","Kazi ya sasa · Hadi","Poste actuel · Au"],
  leaving: ["Reason for leaving","Sababu ya kuondoka","Motif du départ"],
  moreEducation: ["Additional education","Elimu ya ziada","Autres formations"],
  previousOrganisation: ["Previous organisation","Shirika la awali","Organisation précédente"],
  previousPosition: ["Position held","Cheo cha awali","Poste occupé"],
  previousFrom: ["Previous position · From","Kazi ya awali · Kuanzia","Poste précédent · Du"],
  previousTo: ["Previous position · To","Kazi ya awali · Hadi","Poste précédent · Au"],
  responsibilities: ["Key responsibilities","Majukumu makuu","Responsabilités principales"],
  experience: ["Experience","Uzoefu","Expérience"],
  expectedSalary: ["Expected monthly salary","Mshahara wa mwezi unaotarajia","Salaire mensuel souhaité"],
  currentSalary: ["Current monthly salary","Mshahara wa sasa kwa mwezi","Salaire mensuel actuel"],
  benefits: ["Current benefits","Marupurupu ya sasa","Avantages actuels"],
  notice: ["Notice period","Muda wa notisi","Durée du préavis"],
} as const;
export type Field = keyof typeof labels;
export const keys = Object.keys(labels) as Field[];
export const optional = new Set<Field>([
  "middleName","employed","leaving","moreEducation","experience",
  "previousOrganisation","previousPosition","previousFrom","previousTo","responsibilities",
]);
export const multiline = new Set<Field>(["education","moreEducation","leaving","responsibilities","experience","benefits"]);
export const dates = new Set<Field>(["birthDate","currentFrom","currentTo","previousFrom","previousTo"]);
export const limit = (key: Field) => multiline.has(key) ? 1000 : key === "email" ? 254 : key === "phone" ? 40 : key.endsWith("Name") ? 60 : 200;
export const blankProfile = Object.fromEntries(keys.map(k => [k,""])) as Record<Field,string>;
export const currentJobFields = new Set<Field>(["currentOrganisation","currentPosition","currentFrom","currentTo","leaving"]);
export function clearInactiveJob(profile: Record<Field,string>) {
  if (profile.employed !== "no") return profile;
  const next = {...profile};
  for (const key of currentJobFields) next[key] = "";
  return next;
}
export const storedProfile = z.object(Object.fromEntries(keys.map(key => {
  const value = z.string().trim().max(limit(key));
  return [key, optional.has(key) || currentJobFields.has(key) ? value.default("") : value];
})) as Record<Field,z.ZodString | z.ZodDefault<z.ZodString>>);
export const draftProfile = storedProfile.transform(clearInactiveJob);
export const profileSchema = draftProfile.superRefine((data,ctx) => {
  const fail = (key: Field) => ctx.addIssue({code:"custom",path:[key],message:labels[key][0]});
  for (const key of keys) {
    if (data.employed === "no" && currentJobFields.has(key)) continue;
    if (!data[key]) {
      if (!optional.has(key)) fail(key);
      continue;
    }
    if (dates.has(key)) {
      if (key === "currentTo" && data.employed === "yes") {
        if (data[key] !== "Present") fail(key);
      } else if (!z.iso.date().safeParse(data[key]).success || data[key] > new Date().toISOString().slice(0,10)) fail(key);
    }
  }
  if (!z.email().safeParse(data.email).success) fail("email");
  if (!/^\+?[\d ().-]+$/.test(data.phone) || data.phone.replace(/\D/g,"").length < 7) fail("phone");
  if (!["","yes","no"].includes(data.employed)) fail("employed");
  if (data.currentFrom > data.currentTo) fail("currentTo");
  if (data.previousFrom && data.previousTo && data.previousFrom > data.previousTo) fail("previousTo");
  if (data.currentFrom && data.birthDate >= data.currentFrom) fail("birthDate");
  if (data.previousFrom && data.previousFrom <= data.birthDate) fail("previousFrom");
  if (data.previousTo && data.previousTo <= data.birthDate) fail("previousTo");
});
export type Profile = z.infer<typeof profileSchema>;
export const formats = ".pdf,.doc,.docx,.odt,.rtf";
export const maxUpload = 5 * 1024 * 1024;
export function screeningAnswers(p: Profile, letter: string) {
  return {
    interest: letter.trim().slice(0,1000),
    experience: [p.currentPosition,p.previousPosition,p.responsibilities,p.experience,p.education].filter(Boolean).join("\n").slice(0,1000),
    salaryRange: p.expectedSalary,
  };
}
