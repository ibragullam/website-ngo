import DocumentShell from "../document-shell";
export { metadata } from "../document-shell";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { locales } from "@/lib/locales";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!locales.some((locale) => locale === lang)) notFound();

  return <DocumentShell lang={lang}>{children}</DocumentShell>;
}
