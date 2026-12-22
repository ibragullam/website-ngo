import { ArrowUpRight, BookOpen, ChartNoAxesCombined, Compass, Handshake, MapPinned, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { destination } from "@/features/cms/design";
import type { Locale } from "@/lib/locales";
import type { Entry } from "@/lib/navigation";
import styles from "./work-menu.module.css";

const icons = [BookOpen, Compass, MapPinned, ChartNoAxesCombined, Handshake, ShieldCheck];
const titles = {
  en: ["Programs & projects", "Impact & responsibility"],
  sw: ["Programu na miradi", "Matokeo na uwajibikaji"],
  fr: ["Programmes et projets", "Impact et responsabilité"],
};

export function WorkMenu({ links, locale, current, selected }: {
  links: Entry[]; locale: Locale; current: string; selected?: string;
}) {
  return (
    <div className={styles.columns}>
      {titles[locale].map((title, column) => (
        <div role="group" aria-label={title} key={title}>
          <span className={styles.title}>{title}</span>
          {links.slice(column*3, column*3+3).map((item, row) => {
            const Icon = icons[column*3+row];
            return (
              <Link key={item.path} href={destination(locale,item.path)}
                aria-current={current===item.path ? "page" : undefined}
                data-selected={selected===item.path || undefined}>
                <span className={styles.icon}><Icon aria-hidden size={20} strokeWidth={1.8}/></span>
                <span>{item.label[locale]}</span>
                <ArrowUpRight size={16} aria-hidden/>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
