"use client";
import { useState } from "react";
import { render, values } from "@/features/portal/templates";
export function Preview({ subject, body }: { subject: string; body: string }) {
  const [title, setTitle] = useState(subject),
    [text, setText] = useState(body);
  let preview = "";
  try {
    preview = render(
      title + "\n\n" + text,
      Object.fromEntries(values.map((v) => [v, "‹" + v + "›"])),
    );
  } catch {
    preview = "Unknown variable. Use only the fields listed below.";
  }
  return (
    <>
      <label>
        Subject
        <input
          name="subject"
          required
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label>
        Message
        <textarea
          rows={10}
          required
          name="body"
          maxLength={6000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <p>{values.map((v) => "[" + v + "]").join(" · ")}</p>
      <details>
        <summary>Preview template</summary>
        <p style={{ whiteSpace: "pre-wrap" }}>{preview}</p>
      </details>
    </>
  );
}
