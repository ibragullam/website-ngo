"use client";

import { UploadCloud } from "lucide-react";
import { blankProfile, currentJobFields, clearInactiveJob, dates, formats, keys, labels, limit, maxUpload, multiline, optional, profileSchema, screeningAnswers, type Field, type Profile } from "@/features/recruitment/profile";
import styles from "./application.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { careerCopy } from "@/lib/career-copy";
import type { Draft } from "@/features/recruitment/preferences";
import { savePreference } from "./career-tools";
import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

const questionCopy: Record<
  Locale,
  {
    loginTitle: string;
    loginDescription: string;
    signIn: string;
    register: string;
  }
> = {
  en: {
    loginTitle: "Sign in to apply",
    loginDescription: "Create a candidate account or sign in to submit and track an application.",
    signIn: "Sign in",
    register: "Create account",
  },
  sw: {
    loginTitle: "Ingia ili kutuma ombi",
    loginDescription: "Fungua akaunti ya mwombaji au ingia ili kutuma na kufuatilia ombi lako.",
    signIn: "Ingia",
    register: "Fungua akaunti",
  },
  fr: {
    loginTitle: "Connectez-vous pour postuler",
    loginDescription: "Créez un compte candidat ou connectez-vous pour envoyer et suivre votre candidature.",
    signIn: "Se connecter",
    register: "Créer un compte",
  },
};

export function CandidateApplicationGate({
  locale,
  slug,
  copy,
}: {
  locale: Locale;
  slug: string;
  copy: SiteMessages["careers"];
}) {
  const wording = questionCopy[locale];
  const callbackUrl = `/${locale}/work-with-us/careers/${slug}/apply`;
  return (
    <section className="career-application-success">
      <p className="site-eyebrow">{copy.applicationTitle}</p>
      <h2>{wording.loginTitle}</h2>
      <p>{wording.loginDescription}</p>
      <div className="career-apply-actions">
        <Link
          className="site-button site-button-blue"
          href={`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
        >
          {wording.signIn}
        </Link>
        <Link
          className="site-button site-button-outline"
          href={`/auth/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
        >
          {wording.register}
        </Link>
      </div>
    </section>
  );
}

export function PublicApplicationForm({
  jobId,
  jobTitle,
  draft,
  candidate,
  library=[],
  locale,
  copy,
}: {
  jobId: string;
  jobTitle: string;
  candidate: { fullName: string; email: string; phone: string | null };
  draft?: Draft;
  library?: {id:string;name:string;kind:string}[];
  locale: Locale;
  copy: SiteMessages["careers"];
}) {
  const router = useRouter();
  const t = careerCopy(locale);
  const language = locale === "sw" ? 1 : locale === "fr" ? 2 : 0;
  const tr = (en:string,sw:string,fr:string) => [en,sw,fr][language];
  const names = candidate.fullName.trim().split(/\s+/);
  const [profile,setProfile] = useState<Profile>(()=> draft?.profile ? clearInactiveJob(draft.profile) : {
    ...blankProfile, firstName:names[0], lastName:names.length>1 ? names.at(-1)! : "",
    middleName:names.slice(1,-1).join(" "),email:candidate.email,phone:candidate.phone ?? "",
    experience:draft?.answers.experience ?? "",expectedSalary:draft?.answers.salaryRange ?? "",
  });
  const [letter,setLetter] = useState(draft?.coverLetter ?? "");
  const [extra,setExtra]=useState<string[]>([]);
  const [resume,setResume] = useState<File|null>(null);
  const [certificate,setCertificate] = useState<File|null>(null);
  const [busy,setBusy] = useState(false);
  const [review,setReview] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [reading,setReading] = useState(false);
  const version = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const attachment = useRef<HTMLDivElement>(null);
  const optionalText = tr("Optional","Si lazima","Facultatif");
  const present = tr("Present","Hadi sasa","À ce jour");
  const resumeLabel = tr("Resume","Wasifu","CV");
  const certificateLabel = tr("Professional certifications","Vyeti vya taaluma","Certifications professionnelles");
  const coverLabel = tr("Cover letter","Barua ya maombi","Lettre de motivation");
  const sizeError = tr("Use PDF, DOC, DOCX, ODT or RTF. Both files together must be at most 5 MB.","Tumia PDF, DOC, DOCX, ODT au RTF. Jumla isizidi MB 5.","PDF, DOC, DOCX, ODT ou RTF. Maximum 5 Mo au total.");
  const errors = copy.applicationErrors;
  const personal = keys.slice(0,keys.indexOf("education"));
  const work = keys.slice(personal.length,keys.indexOf("expectedSalary"));
  const salary = keys.slice(keys.indexOf("expectedSalary"));
  const options = {"":"—",yes:tr("Yes","Ndiyo","Oui"),no:tr("No","Hapana","Non")};

  function update(key:Field,value:string) {
    setProfile(old=>clearInactiveJob({...old,[key]:value,...(key==="employed" ? {
      currentTo:value==="yes" ? "Present" : old.currentTo==="Present" ? "" : old.currentTo,
    } : {})}));
    setMessage(""); setError("");
  }

  async function selectFile(file:File|null,kind:"import"|"resume"|"certificate") {
    setMessage(""); setError("");
    const cert = kind==="certificate";
    if (file && (!/\.(pdf|docx?|odt|rtf)$/i.test(file.name) || file.size<8 ||
      file.size+((cert ? resume : certificate)?.size ?? 0)>maxUpload)) {
      setError(sizeError); return;
    }
    if (cert) {setCertificate(file); return;}
    const id = ++version.current;
    setResume(file);
    setReading(false);
    if (!file || kind!=="import") return;
    setReading(true);
    const fallback = tr("Resume attached. We couldn’t read more details. Complete the fields below.","Wasifu umeambatishwa. Jaza sehemu zilizosalia.","CV joint. Complétez les champs manuellement.");
    try {
      const {readResume} = await import("@/features/recruitment/resume-reader");
      const found = await readResume(file);
      if (id!==version.current) return;
      const available = keys.filter(k=>!(profile.employed==="no" && currentJobFields.has(k)) && found[k] && !profile[k] && found[k]!.length<=limit(k));
      setProfile(old=>{
        const next = {...old};
        for(const key of available) if(!old[key]) next[key]=found[key]!;
        return clearInactiveJob(next);
      });
      setMessage(available.length ? tr("Review the imported fields","Hakiki taarifa zilizoingizwa","Vérifiez les champs importés")+" · "+available.map(k=>labels[k][language]).join(", ") : fallback);
    } catch { if(id===version.current) setMessage(fallback); }
    finally { if(id===version.current) setReading(false); }
  }

  function upload(kind:"import"|"resume"|"certificate", label:string) {
    const file = kind==="certificate" ? certificate : resume;
    return <div className={styles.upload}>
      <label onDragOver={e=>e.preventDefault()} onDrop={e=>{
        e.preventDefault();
        if(!busy && e.dataTransfer.files.length===1) void selectFile(e.dataTransfer.files[0],kind);
      }}>
        <UploadCloud aria-hidden size={25}/>
        <span>{label}</span>
        <small>{file?.name ?? tr("Choose a file or drag and drop here","Chagua faili au liburute hapa","Choisissez ou déposez un fichier ici")}</small>
        <input type="file" name={kind} accept={formats} aria-label={label} disabled={busy}
          onChange={e=>{const f=e.target.files?.[0]; e.target.value=""; if(f) void selectFile(f,kind);}}/>
      </label>
      {file && <button type="button" disabled={busy} onClick={()=>selectFile(null,kind)}>{tr("Remove","Ondoa","Supprimer")}</button>}
    </div>;
  }

  function field(key:Field) {
    const disabled = profile.employed==="no" && currentJobFields.has(key);
    const required = !disabled && !optional.has(key);
    const current = key==="currentTo" && profile.employed==="yes";
    const props = {name:key, disabled, required, value:profile[key],maxLength:limit(key),
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>update(key,e.target.value)};
    const hint = key==="phone" ? tr("The hiring team may use this number to contact you about this job.","Timu ya ajira inaweza kukupigia kuhusu kazi hii.","Le service de recrutement pourra vous contacter à ce numéro.") :
      key==="address" ? tr("Include your city, region and country.","Weka mji, mkoa na nchi.","Indiquez votre ville, région et pays.") : "";
    return <label key={key} className={multiline.has(key)||key==="address"||key==="employed" ? styles.wide : undefined}>
      <span>{required && <b>* </b>}{labels[key][language]} {!disabled && !required && <small>({optionalText})</small>}</span>
      {key==="employed" ? <select name={key} value={profile[key]} onChange={props.onChange}>{Object.entries(options).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select> :
        multiline.has(key) ? <textarea {...props} rows={3}/> :
        current ? <input name={key} readOnly value={present}/> :
        <input {...props} type={dates.has(key)?"date":key==="email"?"email":key==="phone"?"tel":"text"}
          max={dates.has(key)?new Date().toISOString().slice(0,10):undefined}
          min={key==="previousTo"?profile.previousFrom:key==="currentTo"?profile.currentFrom:undefined}
          placeholder={key==="address"?"Dar es Salaam, United Republic of Tanzania":key.endsWith("Salary")?"TZS":dates.has(key)?"MM/DD/YYYY":undefined}/>}
      {hint && <small>{hint}</small>}
    </label>;
  }
  async function save() {
    setBusy(true);setError("");setMessage("");
    try {
      await savePreference({kind:"draft",jobId,draft:{profile,coverLetter:letter,answers:screeningAnswers(profile,letter)}});
      setMessage(t.stored);
    } catch {setError(errors.failed);}
    finally {setBusy(false);}
  }
  function showReview(value:boolean) {
    setReview(value);setMessage("");setError("");
    requestAnimationFrame(()=>heading.current?.focus());
  }
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy||reading) return;
    const form = event.currentTarget;
    if (!review) {
      if (!resume) {
        setError(resumeLabel+" · "+sizeError);
        attachment.current?.querySelector("input")?.focus(); return;
      }
      const parsed=profileSchema.safeParse(profile);
      if(!parsed.success) {
        const key=parsed.error.issues[0].path[0] as Field;
        const input = form.elements.namedItem(key) as HTMLInputElement;
        input.setCustomValidity(errors.invalid+" · "+labels[key][language]);
        input.reportValidity(); input.setCustomValidity(""); return;
      }
      if(letter.trim().length<50){setError(coverLabel+" · "+t.min+" 50");form.querySelector("textarea[name=coverLetter]")?.scrollIntoView();return;}
      setProfile(parsed.data);showReview(true); return;
    }
    if (!resume) return;
    const body = new FormData(form);
    for(const id of extra)body.append("document",id);
    body.set("jobId",jobId);body.set("profile",JSON.stringify(profile));body.set("coverLetter",letter);
    body.set("resume",resume); if(certificate)body.set("certificate",certificate);
    setBusy(true);setError("");
    try {
      const response=await fetch("/api/applications",{method:"POST",body});
      if(!response.ok){
        setError(response.status===409?errors.duplicate:response.status===404?errors.unavailable:
          response.status===429?errors.rateLimited:[400,413].includes(response.status)?sizeError:errors.failed);
        return;
      }
      const {id}=await response.json();
      router.push("/candidate/dashboard?lang="+locale+"&submitted="+encodeURIComponent(id));
    }catch{setError(errors.failed);}
    finally{setBusy(false);}
  }
  return <form className={"career-application-form vac-wizard "+styles.form} onSubmit={submit}>
    <p className="vac-kicker">{jobTitle}</p>
    <h2 ref={heading} tabIndex={-1}>{review?t.steps[4]:tr("Autofill application","Jaza maombi kiotomatiki","Préremplir la candidature")}</h2>
    {!review ? <>
      <p>{tr("Save time by importing your resume.","Okoa muda kwa kuingiza wasifu wako.","Gagnez du temps en important votre CV.")} {formats.split(",").join(", ")}</p>
      {upload("import",tr("Import resume","Ingiza wasifu","Importer le CV"))}
      <p>{tr("Only empty fields are filled. Review the details before submitting.","Ni sehemu tupu pekee zinazojazwa. Hakiki kabla ya kutuma.","Seuls les champs vides seront remplis. Vérifiez avant l’envoi.")}</p>
      <div role="status">{reading?tr("Reading resume…","Inasoma wasifu…","Lecture du CV…"):message}</div>
      <p><b>*</b> {tr("Required fields","Sehemu za lazima","Champs obligatoires")}</p>
      <section><h3>{tr("Personal information","Taarifa binafsi","Informations personnelles")}</h3>
        <div className={styles.grid}>{personal.map(field)}</div>
      </section>
      <section><h3>{t.steps[0]}</h3>
        <div className={styles.grid}>{work.map(field)}</div>
        <div ref={attachment}>
          {library.length>0 && <details><summary>Use saved documents</summary>
            {library.map(doc=><p key={doc.id}>{doc.name} ? {doc.kind}{" "}
              {doc.kind==="CV"||doc.kind==="Certification"? <button type="button" className="vac-tool" onClick={async()=>{
                try{
                  const response=await fetch("/api/candidate/files/"+doc.id);
                  if(!response.ok)throw Error();
                  await selectFile(new File([await response.blob()],doc.name),doc.kind==="CV"?"resume":"certificate");
                }catch{setError(errors.failed);}
              }}>Attach</button> : <label><input type="checkbox" checked={extra.includes(doc.id)} onChange={e=>setExtra(e.target.checked?[...extra,doc.id]:extra.filter(id=>id!==doc.id))}/> Include</label>}
            </p>)}</details>}
          {upload("resume","* "+resumeLabel)}
          {upload("certificate",certificateLabel+" ("+optionalText+")")}
          <p>{sizeError}</p>
        </div>
      </section>
      <section><h3>{tr("Details","Maelezo","Détails")}</h3>
        <div className={styles.grid}>
          <label className={styles.wide}><span><b>* </b>{coverLabel}</span>
            <textarea required rows={7} minLength={50} maxLength={2000} name="coverLetter" value={letter}
              onChange={e=>{setLetter(e.target.value);setMessage("");}}/>
            <small>{t.min} 50 · {letter.length} / 2000</small>
          </label>
          {salary.map(field)}
        </div>
      </section>
    </> : <>
      <dl className={"vac-review "+styles.review}>
        {keys.filter(k=>profile[k]).map(k=><div key={k}><dt>{labels[k][language]}</dt><dd>{k==="employed"?options[profile[k] as keyof typeof options]:profile[k]==="Present"?present:profile[k]}</dd></div>)}
        {library.filter(d=>extra.includes(d.id)).map(d=><div key={d.id}><dt>{d.kind}</dt><dd>{d.name}</dd></div>)}
        <div><dt>{resumeLabel}</dt><dd>{resume?.name}</dd></div>
        {certificate && <div><dt>{certificateLabel}</dt><dd>{certificate.name}</dd></div>}
        <div><dt>{coverLabel}</dt><dd>{letter}</dd></div>
      </dl>
      <label className="career-consent"><input required type="checkbox" value="accepted" name="consent"/><span>{copy.consentLabel}</span></label>
    </>}
    {error && <p role="alert" className="career-form-error">{error}</p>}
    {message===t.stored && <p>{message}</p>}
    <div className="vac-actions">
      {review && <button type="button" className="vac-tool" disabled={busy} onClick={()=>showReview(false)}>{t.prev}</button>}
      <button type="button" className="vac-tool" disabled={busy||reading} onClick={save}>{t.draft}</button>
      <button type="submit" className="vac-btn" disabled={busy||reading}>{busy?"…":review?copy.submitApplication:t.steps[4]}</button>
    </div>
  </form>;
}
