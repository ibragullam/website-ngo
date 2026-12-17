import DocumentShell from "../document-shell";
export { metadata } from "../document-shell";
import type { ReactNode } from "react";

import "./admin.css";
import "./cms.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <DocumentShell>{children}</DocumentShell>;
}
