import type { Locale } from "@/lib/locales";
import styles from "./members.module.css";

const copy = {
  en: {
    title: "Our Members",
    groups: [
      ["Women", "We work with women who run small businesses, grow crops or raise livestock. We help them build the skills and confidence to earn more and create jobs."],
      ["Youth", "We work with young women and men aged 18 to 35 in agriculture, business and the arts. We help them develop the skills and confidence to start enterprises and work for themselves."],
      ["Men", "Men make up a small share of our members. We work with men who run businesses, grow crops or raise livestock."],
    ],
  },
  sw: {
    title: "Wanachama wetu",
    groups: [
      ["Wanawake", "Tunawasaidia wanawake wenye biashara ndogo, wakulima na wafugaji kukuza ujuzi wa biashara na kujiamini ili kuongeza kipato na kuunda nafasi za kazi."],
      ["Vijana", "Tunafanya kazi na vijana wa kike na wa kiume wenye umri wa miaka 18 hadi 35 katika kilimo, biashara na sanaa. Tunawasaidia kukuza ujuzi na kujiamini ili waanzishe biashara na kujiajiri."],
      ["Wanaume", "Wanaume ni sehemu ndogo ya wanachama wetu. Tunafanya kazi na wanaume wanaoendesha biashara, wanaolima mazao au kufuga mifugo."],
    ],
  },
  fr: {
    title: "Nos membres",
    groups: [
      ["Femmes", "Nous aidons les entrepreneuses, agricultrices et éleveuses à développer leurs compétences et leur confiance pour augmenter leurs revenus et créer des emplois."],
      ["Jeunes", "Nous aidons les jeunes femmes et hommes de 18 à 35 ans actifs dans l’agriculture, le commerce et les arts à acquérir les compétences et la confiance pour créer leur entreprise et travailler à leur compte."],
      ["Hommes", "Les hommes représentent une petite part de nos membres. Ils dirigent des entreprises, cultivent la terre ou pratiquent l’élevage."],
    ],
  },
};

function MemberSymbol({ group }: { group: number }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      {group === 0 && <>
        <circle cx="60" cy="21" r="12" fill="var(--symbol-fill)" />
        <path fill="var(--symbol-fill)" d="M33 65V48a27 27 0 0 1 54 0v17l5 13H28z"/>
        <path fill="var(--symbol-paper)" d="M41 48q18-2 26-16 3 11 12 14v9a19 19 0 0 1-38 0z"/>
        <path fill="var(--symbol-paper)" d="M51 72v8l-9 3 18 16 18-16-9-3v-8"/>
        <path fill="var(--symbol-fill)" d="M46 81q14 23 28 0l12 4q13 4 13 20H21q0-16 13-20z"/>
        <path d="M36 105v-9m48 9v-9"/>
        <circle cx="39" cy="64" r="3" fill="var(--symbol-paper)"/>
        <circle cx="81" cy="64" r="3" fill="var(--symbol-paper)"/>
      </>}
      {group === 1 && <>
        <path fill="var(--symbol-fill)" d="M16 51q-9-8 0-16-1-10 10-10 7-10 16-3 12-3 14 9 10 6 2 18z"/>
        <path fill="var(--symbol-paper)" d="M20 46q13 0 20-8 5 7 13 7v9a16.5 16.5 0 0 1-33 0z"/>
        <path d="M29 69v6m15-6v6"/>
        <path fill="var(--symbol-fill)" d="M6 99q0-20 23-24l8 9 7-9q21 4 21 24z"/>
        <path d="M18 99v-9m19-6v15"/>
        <path fill="var(--symbol-fill)" d="M65 74V53a20 20 0 0 1 40 0v21z"/>
        <path fill="var(--symbol-paper)" d="M71 54q10-1 16-10 3 7 12 10v5a14 14 0 0 1-28 0z"/>
        <path fill="var(--symbol-paper)" d="M78 72v7l-7 3 14 12 14-12-7-3v-7"/>
        <path fill="var(--symbol-fill)" d="M55 103q0-18 21-24 9 16 18 0 20 6 20 24z"/>
        <path d="M67 103v-8m35 8v-8"/>
      </>}
      {group === 2 && <>
        <path fill="var(--symbol-fill)" d="M38 47V33q0-17 19-17h21l-3 6q8 1 8 13v12z"/>
        <path fill="var(--symbol-paper)" d="M40 44q6-3 8-13 10 6 24 5l8 8v8a20 20 0 0 1-40 0z"/>
        <path d="M51 70v7m18-7v7"/>
        <path fill="var(--symbol-fill)" d="M21 105q0-18 14-22l15-6 10 9 10-9 15 6q14 4 14 22z"/>
        <path fill="var(--symbol-paper)" d="M42 80l7 13 11-7 11 7 7-13-8-4-10 10-10-10z"/>
        <path d="M60 86v19m-24 0v-9m48 9v-9M72 97h6"/>
      </>}
    </svg>
  );
}

export function Members({locale}: {locale: Locale}) {
  const t = copy[locale];
  return (
    <section id="our-members" aria-labelledby="members-heading" className={styles.section}>
      <div className="site-container">
        <h2 id="members-heading">{t.title}</h2>
        <div className={styles.groups}>
          <svg className={styles.ribbon} viewBox="0 0 1200 320" aria-hidden="true"
            fill="none" strokeWidth="18" strokeLinecap="round">
            <path d="M56 160a144 144 0 0 0 288 0c0-56 56-56 56 0"/>
            <path d="M400 160c0 56 56 56 56 0a144 144 0 0 1 288 0c0 56 56 56 56 0"/>
            <path d="M800 160c0-56 56-56 56 0a144 144 0 0 0 288 0"/>
          </svg>
          {t.groups.map(([name,description],index)=>(
            <article key={name}>
              <div className={styles.symbol}>
                <MemberSymbol group={index} />
              </div>
              <div>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
