import DocumentShell from "../document-shell";
export const metadata = {
  title: "Supplier portal",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocumentShell>{children}</DocumentShell>;
}
