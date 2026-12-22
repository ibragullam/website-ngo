import Image from "next/image";
import type { Locale } from "@/lib/locales";
import styles from "./director-message.module.css";

const messages = {
  en: {
    heading: "Country Director’s Message",
    role: "Country Director",
    body: <>
      <p>Over the past 9 years, Hand in Hand Eastern Africa Tanzania has proudly worked alongside communities, partners, and local stakeholders to empower women and transform lives through sustainable enterprise development. Together, we’ve equipped women with skills, knowledge, and access to markets, enabling them to build resilient businesses that strengthen families and communities.</p>
      <p>Our journey has delivered tangible results: over <strong>78,000 members</strong> reached, more than <strong>47,000 enterprises</strong> created, and upwards of <strong>69,000 jobs</strong> generated. Beyond these numbers, we have fostered confidence, leadership, and self-reliance, creating lasting change that extends far beyond the individual entrepreneur.</p>
      <p>As we look to the future, we remain committed to scaling impact, deepening engagement, and expanding opportunities across Tanzania. Through continued collaboration and innovation, we aim to create more pathways for economic empowerment and sustainable livelihoods for generations to come.</p>
    </>,
  },
  sw: {
    heading: "Ujumbe wa Mkurugenzi wa Nchi",
    role: "Mkurugenzi wa Nchi",
    body: <>
      <p>Kwa miaka 9 iliyopita, Hand in Hand Eastern Africa Tanzania imejivunia kufanya kazi pamoja na jamii, washirika na wadau wa ndani kuwawezesha wanawake na kubadilisha maisha kupitia uendelezaji wa biashara endelevu. Pamoja, tumewapatia wanawake ujuzi, maarifa na fursa za kufikia masoko, hivyo kuwawezesha kujenga biashara zinazohimili changamoto na kuimarisha familia na jamii.</p>
      <p>Tumepata matokeo yanayoonekana. Tumewafikia zaidi ya <strong>wanachama 78,000</strong>, zaidi ya <strong>biashara 47,000</strong> zimeanzishwa na zaidi ya <strong>ajira 69,000</strong> zimepatikana. Zaidi ya takwimu hizi, tumekuza kujiamini, uongozi na kujitegemea, na kuleta mabadiliko ya kudumu yanayowanufaisha pia watu wengine katika jamii za wajasiriamali.</p>
      <p>Tunapotazama mbele, tutaendelea kupanua manufaa ya kazi yetu, kuimarisha ushirikishwaji na kuongeza fursa kote Tanzania. Kwa kuendeleza ushirikiano na ubunifu, tunalenga kufungua njia zaidi za uwezeshaji wa kiuchumi na kujenga maisha endelevu kwa vizazi vijavyo.</p>
    </>,
  },
  fr: {
    heading: "Message de la directrice nationale",
    role: "Directrice nationale",
    body: <>
      <p>Depuis 9 ans, Hand in Hand Eastern Africa Tanzania est fière de travailler aux côtés des communautés, de ses partenaires et des acteurs locaux pour renforcer l’autonomie des femmes et transformer des vies grâce au développement d’entreprises durables. Ensemble, nous avons donné aux femmes les compétences, les connaissances et l’accès aux marchés nécessaires pour bâtir des entreprises résilientes qui renforcent les familles et les communautés.</p>
      <p>Notre action a porté ses fruits. Nous avons accompagné plus de <strong>78 000 membres</strong> et contribué à la création de plus de <strong>47 000 entreprises</strong> et de plus de <strong>69 000 emplois</strong>. Au-delà de ces chiffres, nous avons renforcé la confiance en soi, le leadership et l’autonomie, suscitant des changements durables dont les effets s’étendent bien au-delà de chaque entrepreneur.</p>
      <p>Pour l’avenir, nous restons déterminés à accroître notre impact, à renforcer la participation et à élargir les possibilités dans toute la Tanzanie. En continuant à collaborer et à innover, nous voulons ouvrir de nouvelles voies vers l’autonomie économique et des moyens de subsistance durables pour les générations à venir.</p>
    </>,
  },
};

export function DirectorMessage({ locale }: { locale: Locale }) {
  const message = messages[locale];
  return (
    <section className={styles.section} aria-labelledby="director-message">
      <div className={`site-container ${styles.layout}`}>
        <h2 id="director-message">{message.heading}</h2>
        <figure>
          <Image src="/team/jane-sabuni.png" alt="" width={768} height={1024}
            sizes="(max-width: 800px) min(90vw, 360px), (max-width: 1300px) 38vw, 460px" />
          <figcaption>
            <strong>Jane Sabuni</strong>
            <span>{message.role}</span>
          </figcaption>
        </figure>
        <div className={styles.letter}>{message.body}</div>
      </div>
    </section>
  );
}
