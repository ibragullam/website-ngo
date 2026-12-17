"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const labels = {
  en: ["Appearance", "System", "Light", "Dark"],
  sw: ["Mwonekano", "Mfumo", "Angavu", "Giza"],
  fr: ["Apparence", "Système", "Clair", "Sombre"],
};

export function ThemeToggle({ locale = "en" }: { locale?: keyof typeof labels }) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const value = mounted ? theme ?? "system" : "system";
  const Icon = value === "system" ? Monitor : value === "light" ? Sun : Moon;
  const [label, system, light, dark] = labels[locale];
  return <span className="appearance" title={label}>
    <Icon size={19} aria-hidden="true" />
    <select aria-label={label} value={value} onChange={e => setTheme(e.target.value)}>
      <option value="system">{system}</option>
      <option value="light">{light}</option>
      <option value="dark">{dark}</option>
    </select>
  </span>;
}
