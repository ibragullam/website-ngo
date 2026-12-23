import DocumentShell from "../document-shell";
import "./portal.css";
export const metadata = {
  title: "Candidate portal · Hand in Hand",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocumentShell>{children}</DocumentShell>;
}
