import DocumentShell from "../document-shell";
export { metadata } from "../document-shell";

export default function RedirectLayout({ children }: { children: React.ReactNode }) {
  return <DocumentShell>{children}</DocumentShell>;
}
