import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { ORGANIZATION_NAME } from "@/lib/branding";
import localFont from "next/font/local";
import "./brand.css";
import "./globals.css";
import "./studio.css";
import "./site.css";
import "./careers.css";
import "./design.css";
import "./editorial.css";
import "./procurement.css";
import "./contact.css";
import "./partners.css";
import "./impact.css";
import "./newsletters.css";
import "./projects.css";
import "./approach.css";
import "./training.css";
import "./brand-components.css";
import "./news.css";

const headings = localFont({ src: "../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", variable: "--jakarta", weight: "200 800", display: "swap" });
const body = localFont({ src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", variable: "--inter", weight: "100 900", display: "swap" });
const mono = localFont({ src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", variable: "--jetbrains", weight: "100 800", display: "swap", preload: false });

export const metadata: Metadata = {
  title: {
    default: `${ORGANIZATION_NAME} | Empowering communities, changing lives`,
    template: `%s | ${ORGANIZATION_NAME}`,
  },
  description:
    "Works alongside communities to deliver humanitarian relief, education, and sustainable development.",
};

export default function DocumentShell({ children, lang = "en" }: { children: React.ReactNode; lang?: string }) {
  return (
    <html className={[headings.variable, body.variable, mono.variable].join(" ")} lang={lang} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          disableTransitionOnChange
          enableSystem
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
