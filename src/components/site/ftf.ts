import type {Locale} from "@/lib/locales";

export const funders="Friedkin Conservation Fund (MWIBA Holdings Limited) · TUI Care Foundation";
export const ftf:Record<Locale,{
 overview:string;location:string;dates:string;goal:string;approach:string;
 funding:string;labels:[string,string,string]
}>={
 en:{
  overview:"Field to Fork Tanzania helps communities near Maswa Game Reserve build livelihoods through small businesses and sustainable farming.",
  location:"Meatu District · Maswa Game Reserve area",
  dates:"December 2024 – November 2027 (36 months)",
  goal:"The project aims to train 2,700 members, 80% of them women. Participants will follow Hand in Hand’s four-step job creation model, combining business and technical training with practical instruction in environmentally friendly farming.",
  approach:"The programme aims to help members start or expand microenterprises, increase their income and cope with financial setbacks. By teaching new farming techniques and addressing barriers to gender equity and inclusion, it seeks to improve living standards and help families break the cycle of poverty.",
  funding:"Co-funded by",
  labels:["Members to train","Microenterprises to start or expand","Jobs to support"]
 },
 sw:{
  overview:"Field to Fork Tanzania inasaidia jamii zilizo karibu na Pori la Akiba la Maswa kuboresha maisha kupitia biashara ndogo na kilimo endelevu.",
  location:"Wilaya ya Meatu · Karibu na Pori la Akiba la Maswa",
  dates:"Desemba 2024 – Novemba 2027 (miezi 36)",
  goal:"Mradi unalenga kutoa mafunzo kwa wanachama 2,700, ambapo asilimia 80 ni wanawake. Washiriki watafuata mfumo wa Hand in Hand wa hatua nne za kuunda ajira. Watapata mafunzo ya biashara, ufundi na mbinu za kilimo rafiki kwa mazingira.",
  approach:"Mradi unalenga kusaidia wanachama kuanzisha au kupanua biashara ndogo sana, kuongeza kipato na kukabiliana na changamoto za kifedha. Kwa kufundisha mbinu mpya za kilimo na kuondoa vikwazo vya usawa wa kijinsia na ujumuishi, mradi unalenga kuboresha maisha na kusaidia familia kujikwamua kutoka katika umaskini.",
  funding:"Wafadhili wa pamoja",
  labels:["Wanachama watakaopata mafunzo","Biashara ndogo sana zitakazoanzishwa au kupanuliwa","Ajira zitakazosaidiwa"]
 },
 fr:{
  overview:"Field to Fork Tanzania aide les communautés proches de la réserve de Maswa à développer leurs moyens de subsistance grâce aux petites entreprises et à l’agriculture durable.",
  location:"District de Meatu · Près de la réserve de Maswa",
  dates:"Décembre 2024 – novembre 2027 (36 mois)",
  goal:"Le projet vise à former 2 700 membres, dont 80 % de femmes. Les participants suivront le modèle de création d’emplois en quatre étapes de Hand in Hand. La formation associe gestion d’entreprise, compétences techniques et pratiques agricoles respectueuses de l’environnement.",
  approach:"Le programme vise à aider les membres à créer ou à développer des microentreprises, à augmenter leurs revenus et à faire face aux difficultés financières. En enseignant de nouvelles techniques agricoles et en levant les obstacles à l’équité de genre et à l’inclusion, il cherche à améliorer les conditions de vie et à aider les familles à sortir du cycle de la pauvreté.",
  funding:"Cofinancement",
  labels:["Membres à former","Microentreprises à créer ou à développer","Emplois à soutenir"]
 }
};
