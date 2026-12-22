import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HandHeart, Sprout } from "lucide-react";
import { getMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";
import styles from "./mission.module.css";

const copy = {
  en: {
    mission: "We help women and their communities lift themselves out of poverty by building sustainable businesses.",
    visionLabel: "Our vision",
    vision: "We envision a society where people have the power to build lasting businesses and create jobs.",
    alt: "A woman tending chickens on a poultry farm",
  },
  sw: {
    mission: "Tunawasaidia wanawake na jamii zao kujikwamua kutoka kwenye umaskini kwa kuanzisha biashara endelevu.",
    visionLabel: "Maono yetu",
    vision: "Tunatamani kuona jamii yenye uwezo wa kujenga biashara endelevu na kuunda nafasi za kazi.",
    alt: "Mwanamke akitunza kuku shambani",
  },
  fr: {
    mission: "Nous aidons les femmes et leurs communautés à sortir de la pauvreté en créant des entreprises durables.",
    visionLabel: "Notre vision",
    vision: "Nous aspirons à une société où chacun a les moyens de bâtir des entreprises pérennes et de créer des emplois.",
    alt: "Une femme prend soin des poulets dans un élevage",
  },
};

export function MissionVision({ locale, home = false }: { locale: Locale; home?: boolean }) {
  const t = copy[locale];
  const m = getMessages(locale);
  return (
    <section className={home ? "site-container" : undefined}>
      <div className={styles.panel}>
        <div className={styles.photo}>
          <Image fill unoptimized src="/newsletters/quarter-one-2026/photo-1-1.webp" alt={t.alt} />
        </div>
        <div className={styles.text}>
          {home && <span>{m.about.eyebrow}</span>}
          <div>
            <h2><HandHeart aria-hidden />{m.home.missionLabel}</h2>
            <p>{t.mission}</p>
          </div>
          <div>
            <h2><Sprout aria-hidden />{t.visionLabel}</h2>
            <p>{t.vision}</p>
          </div>
          {home && <Link href={`/${locale}/who-we-are`}>{m.home.aboutCta}<ArrowRight size={18} aria-hidden /></Link>}
        </div>
      </div>
    </section>
  );
}
