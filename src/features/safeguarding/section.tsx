import { Mail, ShieldCheck } from "lucide-react";
import type { Locale } from "@/lib/locales";
import { address, safeguarding } from "./copy";
import { CopyAddress } from "./copy-address";
import styles from "./safeguarding.module.css";

export function Safeguarding({locale, hasTitle}: {locale:Locale; hasTitle:boolean}) {
  const t = safeguarding[locale];
  const Title = hasTitle ? "h2" : "h1";
  return (
    <section className={styles.page} aria-labelledby="safeguarding-title">
      <div className={styles.intro}>
        <div className={`site-container ${styles.columns}`}>
          <div>
            <Title id="safeguarding-title">{t.title}</Title>
            <p className={styles.lead}>{t.lead}</p>
            <p>{t.intro}</p>
          </div>
          <aside id="report" className={styles.report} aria-labelledby="report-heading">
            <ShieldCheck size={36} aria-hidden/>
            <h2 id="report-heading">{t.report}</h2>
            <p>{t.instruction}</p>
            <a href={`mailto:${address}`}><Mail size={19} aria-hidden/>{address}</a>
            <CopyAddress address={address} label={t.copy} copied={t.copied} failed={t.failed}/>
          </aside>
        </div>
      </div>
      <div className={`site-container ${styles.policy}`}>
        <h2>{t.heading}</h2>
        <ol role="list">
          {t.principles.map(([title,body],index)=>(
            <li key={title}>
              <span aria-hidden>{String(index+1).padStart(2,"0")}</span>
              <div><h3>{title}</h3><p>{body}</p></div>
            </li>
          ))}
        </ol>
        <a href="#report"><ShieldCheck size={20} aria-hidden/>{t.report}</a>
      </div>
    </section>
  );
}
