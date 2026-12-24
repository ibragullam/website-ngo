"use client";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { passes } from "./contrast";
import Image from "next/image";
const official = {
  primary: "#00618a",
  secondary: "#2e3487",
  accent: "#50b4e9",
  heading: "Plus Jakarta Sans",
  body: "Inter",
  logo: "/hand-in-hand-east-africa-logo.png",
  icon: "/favicon.ico",
};
export type Scheme = typeof official;
export default function Appearance({
  saved,
  save,
}: {
  saved?: Scheme;
  save: (f: FormData) => Promise<void>;
}) {
  const [s, set] = useState(saved || official);
  const ok = passes(s.primary) && passes(s.secondary);
  const font = (v: string) =>
    v === "Inter" ? "var(--inter)" : "var(--jakarta)";
  return (
    <>
      <div className="sheet line">
        <div>
          <h2>Personal appearance</h2>
          <small>Theme for this browser</small>
        </div>
        <ThemeToggle />
      </div>
      <div className="charts">
        <form className="sheet stack" action={save}>
          <h2>Organization draft</h2>
          {(
            [
              "primary",
              "secondary",
              "accent",
              "heading",
              "body",
              "logo",
              "icon",
            ] as const
          ).map((k) => (
            <label key={k}>
              {k === "icon" ? "Favicon" : k[0].toUpperCase() + k.slice(1)}
              {["heading", "body"].includes(k) ? (
                <select
                  name={k}
                  value={s[k]}
                  onChange={(e) => set({ ...s, [k]: e.target.value })}
                >
                  <option>Inter</option>
                  <option>Plus Jakarta Sans</option>
                </select>
              ) : (
                <input
                  name={k}
                  type={["logo", "icon"].includes(k) ? "text" : "color"}
                  value={s[k]}
                  onChange={(e) => set({ ...s, [k]: e.target.value })}
                />
              )}
            </label>
          ))}
          <small>
            Use an approved local media path under /uploads/cms/. Accent is
            decorative.
          </small>
          <p role="status">
            {ok
              ? "White text passes the 4.5 to 1 contrast check."
              : "Darken primary and secondary colours before saving."}
          </p>
          <button type="button" onClick={() => set(official)}>
            Restore official defaults
          </button>
          <button className="primary" disabled={!ok}>
            Save appearance draft
          </button>
        </form>
        <section
          className="sheet stack"
          style={{
            background: "white",
            color: "#18205c",
            alignSelf: "start",
            fontFamily: font(s.body),
          }}
        >
          {/^\/[\w./-]+$/.test(s.logo) && !s.logo.includes("..") && (
            <Image
              src={s.logo}
              unoptimized
              width={205}
              height={65}
              alt="Organization preview"
            />
          )}
          <div
            style={{
              background: s.secondary,
              color: "white",
              padding: 24,
              borderBottom: "5px solid " + s.accent,
              borderRadius: 14,
            }}
          >
            <h2 style={{ fontFamily: font(s.heading), color: "white" }}>
              Tenders & Consultancies
            </h2>
            <p>Explore opportunities in Tanzania.</p>
          </div>
          <div
            style={{
              background: s.primary,
              color: "white",
              padding: 12,
              borderRadius: 10,
              textAlign: "center",
            }}
          >
            Browse opportunities
          </div>
        </section>
      </div>
    </>
  );
}
