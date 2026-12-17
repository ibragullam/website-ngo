import type {Locale} from "./locales";

const guidance = {
  projects:[
    "To ask about a project, include the country or district, the program area and the period you’re interested in. Use the program directory to narrow your request.",
    "Unapouliza kuhusu mradi, taja nchi au wilaya, aina ya programu na kipindi unachotaka kujua. Tumia orodha ya programu kuchagua eneo.",
    "Pour vous renseigner sur un projet, indiquez le pays ou le district, le programme et la période concernés. Consultez les programmes pour préciser votre demande."
  ],
  opportunity:[
    "Ask the team for the official notice, eligibility requirements and closing date. Verify the submission address before sharing documents. The careers portal is for job applications.",
    "Omba tangazo rasmi, masharti na tarehe ya mwisho. Hakikisha anwani ya kutuma nyaraka ni sahihi. Tovuti ya ajira ni ya maombi ya kazi.",
    "Demandez l’avis officiel, les critères et la date limite. Vérifiez l’adresse de dépôt avant tout envoi. Le portail de recrutement est réservé aux candidatures à un emploi."
  ],
  safeguarding:[
    "Ask for a confidential reporting channel. Keep names, identifying details and case documents out of general enquiries. In immediate danger, contact local emergency services.",
    "Omba njia ya kutoa taarifa kwa siri. Usijumuishe majina, utambulisho au nyaraka za kesi katika maswali ya kawaida. Ukiwa hatarini, wasiliana na huduma za dharura za eneo lako.",
    "Demandez un canal de signalement confidentiel. Évitez les noms, les détails personnels et les documents sensibles dans une demande générale. En cas de danger immédiat, contactez les secours locaux."
  ],
  partnerships:[
    "Introduce your organization, the communities you work with and the program you would like to discuss. Include a brief outline of the support you can offer or need.",
    "Tambulisha shirika lako, jamii unazofanya kazi nazo na programu unayotaka kujadili. Eleza kwa kifupi msaada unaoweza kutoa au unaohitaji.",
    "Présentez votre organisme, les communautés concernées et le programme qui vous intéresse. Précisez brièvement le soutien proposé ou recherché."
  ],
  media:[
    "For a copy or permission to reuse material, include the topic, date, preferred language and intended use. Confirm permission before publishing identifiable images or personal stories.",
    "Kuomba nakala au ruhusa ya kutumia maudhui, taja mada, tarehe, lugha na matumizi. Pata ruhusa kabla ya kuchapisha picha za watu au hadithi zao.",
    "Pour obtenir une copie ou une autorisation de réutilisation, précisez le sujet, la date, la langue et l’usage prévu. Vérifiez les droits avant de publier des portraits ou des récits personnels."
  ],
  events:[
    "Ask for the date, time zone, venue and registration instructions before making travel plans. Include any accessibility requirements in your request.",
    "Omba tarehe, saa na ukanda wa saa, mahali na maelekezo ya usajili kabla ya kupanga safari. Eleza mahitaji ya ufikivu.",
    "Demandez la date, le fuseau horaire, le lieu et les modalités d’inscription avant de prévoir un déplacement. Signalez vos besoins d’accessibilité."
  ],
  impact:[
    "For figures you can cite, request the reporting year, geographic coverage and measurement method. Specify the program and indicators you need.",
    "Ili kupata takwimu za kunukuu, omba mwaka wa ripoti, maeneo na mbinu ya upimaji. Taja programu na viashiria unavyohitaji.",
    "Pour citer des résultats, demandez l’année de référence, la zone géographique et la méthode de mesure. Précisez le programme et les indicateurs souhaités."
  ],
  organization:[
    "Request the latest approved document from the team. Include the topic, reporting period and preferred language so the team can identify the relevant edition.",
    "Omba hati ya hivi karibuni iliyoidhinishwa. Taja mada, kipindi cha ripoti na lugha ili timu iweze kutambua toleo husika.",
    "Demandez à l’équipe le dernier document approuvé. Précisez le sujet, la période et la langue pour identifier la bonne édition."
  ]
};
export function guidanceFor(path:string,l:Locale){
  const section=path.split("/")[0];
  const topic=path.endsWith("/safeguarding")?"safeguarding":path.endsWith("/partnerships")?"partnerships":
    path.endsWith("/events")?"events":path.endsWith("/success-stories")?"media":
    section==="projects"?"projects":section==="work-with-us"?"opportunity":
    section==="impact"?"impact":section==="media"?"media":"organization";
  return guidance[topic][{en:0,sw:1,fr:2}[l]];
}
