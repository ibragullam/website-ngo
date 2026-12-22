"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";

export function PasswordField(props: ComponentProps<"input">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return <span className="password-field">
    <input {...props} type={visible ? "text" : "password"} />
    <button type="button" aria-pressed={visible} aria-label={(visible ? "Hide " : "Show ") +
      (props.name === "confirmPassword" ? "confirmation password" : "password")}
      onClick={() => setVisible(!visible)}><Icon size={18} aria-hidden="true" /></button>
  </span>;
}
