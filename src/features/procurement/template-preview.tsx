"use client";
import { useState } from "react";
export function TemplatePreview({ initial }: { initial: string }) {
  const [text, set] = useState(initial);
  const sample: Record<string, string> = {
    name: "DEMO Supplier",
    company: "DEMO Supplier",
    reference: "DEMO-001",
    title: "Office equipment",
    category: "HIH/03/2027",
    deadline: "30 June 2028",
    date: "23 December 2026",
    instructions: "Use the contact on the published notice.",
    organization: "Hand in Hand",
    contact: "example@example.invalid",
    status: "Selected",
  };
  const [subject, body] = text
    .replace(/\{(\w+)\}/g, (_, k) =>
      Object.hasOwn(sample, k) ? sample[k] : "",
    )
    .split("|");
  return (
    <>
      <label>
        Subject | Body
        <textarea
          name="text"
          value={text}
          onChange={(e) => set(e.target.value)}
          maxLength={2000}
          rows={5}
        />
      </label>
      <details open>
        <summary>Preview with fictional data</summary>
        <strong>{subject}</strong>
        <p>{body}</p>
      </details>
    </>
  );
}
