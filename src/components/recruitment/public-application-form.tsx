"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { careerCopy } from "@/lib/career-copy";
import type { Draft } from "@/features/recruitment/preferences";
import { savePreference } from "./career-tools";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { candidateApplicationSchema } from "@/features/recruitment/validation";
import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

type ApplicationInput = z.input<typeof candidateApplicationSchema>;
type ApplicationOutput = z.output<typeof candidateApplicationSchema>;

const questionCopy: Record<
  Locale,
  {
    interest: string;
    experience: string;
    salaryRange: string;
    loginTitle: string;
    loginDescription: string;
    signIn: string;
    register: string;
    submitting: string;
  }
> = {
  en: {
    interest: "Why are you interested in this role?",
    experience: "Describe your most relevant experience",
    salaryRange: "What is your expected salary range?",
    loginTitle: "Sign in to apply",
    loginDescription: "Create a candidate account or sign in to submit and track an application.",
    signIn: "Sign in",
    register: "Create account",
    submitting: "Submitting… AI screening will begin after submission.",
  },
  sw: {
    interest: "Kwa nini una nia ya nafasi hii?",
    experience: "Eleza uzoefu wako unaohusiana zaidi na nafasi hii",
    salaryRange: "Unatarajia mshahara wa kiwango gani?",
    loginTitle: "Ingia ili kutuma ombi",
    loginDescription: "Fungua akaunti ya mwombaji au ingia ili kutuma na kufuatilia ombi lako.",
    signIn: "Ingia",
    register: "Fungua akaunti",
    submitting: "Inatuma… Uchunguzi wa AI utaanza baada ya kutuma.",
  },
  fr: {
    interest: "Pourquoi ce poste vous intéresse-t-il ?",
    experience: "Décrivez votre expérience la plus pertinente",
    salaryRange: "Quelle est votre fourchette salariale souhaitée ?",
    loginTitle: "Connectez-vous pour postuler",
    loginDescription: "Créez un compte candidat ou connectez-vous pour envoyer et suivre votre candidature.",
    signIn: "Se connecter",
    register: "Créer un compte",
    submitting: "Envoi… L’analyse par IA commencera après l’envoi.",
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
  locale,
  copy,
}: {
  jobId: string;
  jobTitle: string;
  candidate: { fullName: string; email: string; phone: string | null };
  draft?: Draft;
  locale: Locale;
  copy: SiteMessages["careers"];
}) {
  const router = useRouter();

  const [serverError, setServerError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const wording = questionCopy[locale];
  const {
    register,
    handleSubmit, trigger, control, getValues,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput, undefined, ApplicationOutput>({
    mode: "onChange",
    resolver: zodResolver(candidateApplicationSchema),
    defaultValues: {
      jobId,
      coverLetter: draft?.coverLetter ?? "",
      answers: draft?.answers ?? { interest: "", experience: "", salaryRange: "" },
    },
  });

  const t = careerCopy(locale);
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const values = useWatch({ control });
  const busy = saving || isSubmitting;
  const move = (next: number) => {
    setServerError(null);
    setFileError(null);
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  };
  async function advance() {
    if (step === 1 && !(await trigger(["coverLetter","answers.experience"], { shouldFocus: true }))) return;
    if (step === 2 && !(await trigger(["answers.interest","answers.salaryRange"], { shouldFocus: true }))) return;
    if (step === 3 && (!file || file.size < 8 || file.size > 5*1024*1024 || !/\.(pdf|docx?)$/i.test(file.name))) {
      setFileError(copy.applicationErrors.resume);
      return;
    }
    move(step + 1);
  }
  async function store() {
    setSaving(true);
    setServerError(null);
    const { coverLetter, answers } = getValues();
    try {
      await savePreference({ kind: "draft", jobId, draft: { coverLetter, answers } });
      setSaved(true);
    } catch { setServerError(copy.applicationErrors.failed); }
    finally { setSaving(false); }
  }
  const submit = () => handleSubmit(async data => {
    if (!file) { move(3); return; }
    const form = new FormData();
    form.set("resume",file);
    form.set("jobId",data.jobId);
    form.set("coverLetter",data.coverLetter);
    form.set("answers", JSON.stringify(data.answers));
    form.set("consent",data.consent);
    setServerError(null);
    try {
      const response = await fetch("/api/applications",{ method:"POST", body:form });
      if (!response.ok) {
        const err = copy.applicationErrors;
        setServerError(response.status === 409 ? err.duplicate : response.status === 404 ? err.unavailable :
          response.status === 429 ? err.rateLimited : response.status === 400 ? err.resume : err.failed);
        return;
      }
      const { id } = await response.json();
      router.push("/dashboard?lang=" + locale + "&submitted=" + encodeURIComponent(id));
    } catch { setServerError(copy.applicationErrors.failed); }
  }, () => setServerError(copy.applicationErrors.invalid))();

  return (
    <form className="career-application-form vac-wizard" noValidate
      onChange={() => setSaved(false)}
      onSubmit={event => {
        event.preventDefault();
        if (!busy) void (step === 4 ? submit() : advance());
      }}>
      <p className="vac-kicker">{jobTitle}</p>
      <h2 tabIndex={-1} ref={heading}>{step+1} / 5 · {t.steps[step]}</h2>
      <ol>{t.steps.map((name,i) => <li key={name} aria-current={i === step ? "step" : undefined} className={i <= step ? "filled" : ""}>{name}</li>)}</ol>
      {step === 0 && <>
        <p>{copy.applicationDescription}</p>
        <dl className="vac-review">
          <dt>{copy.nameLabel}</dt><dd>{candidate.fullName}</dd>
          <dt>{copy.emailFieldLabel}</dt><dd>{candidate.email}</dd>
          {candidate.phone && <><dt>{copy.phoneLabel}</dt><dd>{candidate.phone}</dd></>}
        </dl>
      </>}
      {step === 1 && <div className="career-form-grid" key="experience">
        <label className="career-form-full">{t.letter}
          <textarea rows={6} required maxLength={2000} {...register("coverLetter")} />
          <span>{t.min}: 50 · {values.coverLetter?.length ?? 0} / 2000</span>
          {errors.coverLetter && <small role="alert">{copy.applicationErrors.invalid}</small>}
        </label>
        <label className="career-form-full">{wording.experience}
          <textarea rows={4} required maxLength={1000} {...register("answers.experience")} />
          <span>{t.min}: 20 · {values.answers?.experience?.length ?? 0} / 1000</span>
          {errors.answers?.experience && <small role="alert">{copy.applicationErrors.invalid}</small>}
        </label>
      </div>}
      {step === 2 && <div className="career-form-grid" key="questions">
        <label className="career-form-full">{wording.interest}
          <textarea rows={4} maxLength={1000} required {...register("answers.interest")} />
          <span>{t.min}: 20 · {values.answers?.interest?.length ?? 0} / 1000</span>
          {errors.answers?.interest && <small role="alert">{copy.applicationErrors.invalid}</small>}
        </label>
        <label className="career-form-full">{wording.salaryRange}
          <input required maxLength={200} {...register("answers.salaryRange")} />
          {errors.answers?.salaryRange && <small role="alert">{t.min}: 2</small>}
        </label>
      </div>}
      <div hidden={step !== 3}>
        <div className="career-form-grid">
          <label className="career-form-full career-file-field">{copy.resumeLabel}
            <input required type="file" accept=".pdf,.doc,.docx" onChange={e => {
              setFile(e.target.files?.[0] ?? null); setFileError(null);
            }} />
            <span>{copy.resumeHelp}</span>
          </label>
        </div>
      </div>
      {step === 4 && <>
        <dl className="vac-review">
          <dt>{copy.nameLabel}</dt><dd>{candidate.fullName} · {candidate.email}</dd>
          <dt>{t.letter}</dt><dd>{values.coverLetter}</dd>
          <dt>{wording.experience}</dt><dd>{values.answers?.experience}</dd>
          <dt>{wording.interest}</dt><dd>{values.answers?.interest}</dd>
          <dt>{wording.salaryRange}</dt><dd>{values.answers?.salaryRange}</dd>
          <dt>{copy.resumeLabel}</dt><dd>{file?.name}</dd>
        </dl>
        <label className="career-consent">
          <input required type="checkbox" value="accepted" {...register("consent")} />
          <span>{copy.consentLabel}</span>
        </label>
      </>}
      {saved && <p role="status">{t.stored}</p>}
      {(fileError || serverError) && <p role="alert" className="career-form-error">{fileError || serverError}</p>}
      <div className="vac-actions">
        {step > 0 && <button type="button" className="vac-tool" disabled={busy} onClick={() => move(step-1)}>{t.prev}</button>}
        <button type="button" className="vac-tool" disabled={busy} onClick={store}>{saving ? "…" : t.draft}</button>
        <button type="submit" className="vac-btn" disabled={busy}>
          {isSubmitting ? wording.submitting : step === 4 ? copy.submitApplication : t.next}
        </button>
      </div>
    </form>
  );
}
