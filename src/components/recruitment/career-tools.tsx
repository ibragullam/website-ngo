"use client";

import { Bell, Bookmark, Check, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CareerPreference } from "@/features/recruitment/preferences";
import { careerCopy } from "@/lib/career-copy";
import type { Locale } from "@/lib/locales";

export async function savePreference(value: CareerPreference) {
  const response = await fetch("/api/candidate/preferences", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value),
  });
  if (!response.ok) throw new Error("Save failed");
}

export function Toggle({ locale, value, signedIn, callback }: {
  locale: Locale; value: Exclude<CareerPreference, { kind: "draft" }>; signedIn: boolean; callback: string;
}) {
  const router = useRouter();
  const t = careerCopy(locale);
  const [pending, setPending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const Icon = value.kind === "alerts" ? Bell : Bookmark;
  const label = value.kind === "alerts" ? (value.enabled ? t.alert : t.stop) : (value.enabled ? t.save : t.remove);
  if (!signedIn) return <Link className="vac-tool" href={"/auth/login?callbackUrl=" + encodeURIComponent(callback)}><Icon />{label}</Link>;
  return <>
    <button type="button" className="vac-tool" disabled={busy} aria-pressed={!value.enabled} onClick={async () => {
      setBusy(true);
      setFailed(false);
      try { await savePreference(value); setPending(value.kind === "alerts" && value.enabled); router.refresh(); }
      catch { setFailed(true); }
      finally { setBusy(false); }
    }}><Icon fill={value.enabled ? "none" : "currentColor"} />{busy ? "…" : label}</button>
    {pending && <span role="status">{{ en: "Check your email to confirm within 24 hours.", sw: "Angalia barua pepe kuthibitisha ndani ya saa 24.", fr: "Confirmez par courriel sous 24 heures." }[locale]}</span>}
    {failed && <span role="alert">{{ en: "Could not save. Sign in and retry.", sw: "Haikuhifadhiwa. Ingia na ujaribu tena.", fr: "Échec. Reconnectez-vous et réessayez." }[locale]}</span>}
  </>;
}

export function Share({ path, locale }: { path: string; locale: Locale }) {
  const t = careerCopy(locale);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  return <>
    <button className="vac-tool" type="button" onClick={async () => {
      const link = new URL(path, window.location.origin).href;
      try {
        if (navigator.share) await navigator.share({ url: link });
        else { await navigator.clipboard.writeText(link); setCopied(true); }
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) setUrl(link);
      }
    }}>{copied ? <Check /> : <Share2 />}{copied ? t.copied : t.share}</button>
    {url && <input aria-label={t.share} readOnly value={url} onFocus={e => e.target.select()} />}
  </>;
}
