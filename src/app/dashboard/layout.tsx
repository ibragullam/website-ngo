import DocumentShell from "../document-shell";
export { metadata } from "../document-shell";
import type { ReactNode } from "react";

import "../admin/admin.css";

export default function CandidateDashboardLayout({
  children,
}: { children: ReactNode }) {
  return <DocumentShell>{children}</DocumentShell>;
}
