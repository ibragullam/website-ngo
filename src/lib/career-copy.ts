import type { Locale } from "./locales";

export const employment = {
  FULL_TIME: "fullTime", PART_TIME: "partTime", CONTRACT: "contract",
  TEMPORARY: "temporary", INTERNSHIP: "internship",
} as const;
export const workplaces = { ON_SITE: "onSite", HYBRID: "hybrid", REMOTE: "remote" } as const;

export function careerCopy(locale: Locale) {
  const t = (en: string, sw: string, fr: string) => ({ en, sw, fr })[locale];
  return {
    title: t("Build your career.", "Jenga taaluma yako.", "Bâtissez votre carrière."),
    accent: t("Change lives.", "Badili maisha.", "Changez des vies."),
    intro: t("Work alongside communities across Eastern Africa to build lasting livelihoods.",
      "Shirikiana na jamii za Afrika Mashariki kujenga njia endelevu za kujipatia kipato.",
      "Travaillez avec les communautés d’Afrique de l’Est pour créer des moyens de subsistance durables."),
    browse: t("Explore vacancies", "Tazama nafasi", "Voir les postes"),
    account: t("My applications", "Maombi yangu", "Mes candidatures"),
    login: t("Candidate login", "Ingia kama mwombaji", "Espace candidat"),
    programs: t("Explore our programs","Tazama programu zetu","Nos programmes"),
    why: t("Why work with us?", "Kwa nini ufanye kazi nasi?", "Pourquoi nous rejoindre ?"),
    values: [
      [t("Community impact","Manufaa kwa jamii","Impact local"),t("Help people turn their skills into sustainable livelihoods.","Saidia watu kutumia ujuzi wao kujipatia kipato endelevu.","Aidez les personnes à vivre durablement de leurs compétences.")],
      [t("Professional growth","Ukuaji wa kitaaluma","Développement professionnel"),t("Learn from local entrepreneurs and colleagues in the field.","Jifunze kutoka kwa wajasiriamali na wenzako kazini.","Apprenez auprès des entrepreneurs locaux et de vos collègues sur le terrain.")],
      [t("Collaboration","Ushirikiano","Collaboration"),t("Plan and deliver projects with communities and partners.","Panga na tekeleza miradi pamoja na jamii na washirika.","Concevez des projets avec les communautés et les partenaires.")],
      [t("Inclusion","Ujumuishi","Inclusion"),t("Make space for different voices in the decisions that affect them.","Shirikisha watu mbalimbali katika maamuzi yanayowahusu.","Donnez la parole aux personnes concernées par les décisions.")],
    ],
    process: t("How recruitment works","Mchakato wa ajira","Étapes du recrutement"),
    stages: [
      t("Apply online","Tuma ombi mtandaoni","Candidature en ligne"),
      t("Application review","Mapitio ya maombi","Examen du dossier"),
      t("Interview","Usaili","Entretien"),
      t("Decision","Uamuzi","Décision"),
      t("Onboarding","Utambulisho kazini","Intégration"),
    ],
    faq: t("Frequently asked questions","Maswali ya mara kwa mara","Questions fréquentes"),
    questions: [
      [t("How do I apply?","Ninaombaje kazi?","Comment postuler ?"), t("Choose an open role, sign in or create an account, and attach your CV as a PDF, DOC or DOCX file up to 5 MB.","Chagua nafasi, ingia au fungua akaunti, kisha ambatisha wasifu wa PDF, DOC au DOCX usiozidi MB 5.","Choisissez un poste, connectez-vous ou créez un compte et joignez votre CV au format PDF, DOC ou DOCX de 5 Mo maximum.")],
      [t("Can I finish later?","Je, naweza kuendelea baadaye?","Puis-je reprendre plus tard ?"),t("Save your draft and reopen it from your dashboard before the deadline. Attach your CV again when you return.","Hifadhi rasimu na uifungue kwenye dashibodi kabla ya mwisho wa maombi. Ambatisha wasifu tena unaporudi.","Enregistrez votre brouillon et rouvrez-le avant la date limite depuis votre tableau de bord. Joignez de nouveau votre CV.")],
      [t("How are applications reviewed?","Maombi hupitiwaje?","Comment les dossiers sont-ils évalués ?"),t("AI-assisted screening may shortlist or reject applications. Track your status in My applications.","Uchambuzi kwa msaada wa AI unaweza kuchagua au kukataa ombi. Fuatilia hali kwenye Maombi yangu.","La présélection assistée par IA peut retenir ou écarter une candidature. Suivez son état dans Mes candidatures.")],
    ],
    inclusion: t("We welcome applications from people of all backgrounds. Focus on the skills and experience relevant to this role.",
      "Tunakaribisha waombaji wa asili zote. Eleza ujuzi na uzoefu unaohusiana na nafasi hii.",
      "Les candidatures de tous horizons sont les bienvenues. Présentez vos compétences et expériences en lien avec ce poste."),
    safety:t("Recruitment safety","Usalama wa waombaji","Sécurité du recrutement"),
    warning:t("Use this portal to apply. Do not send money or share banking details with anyone promising a job or interview.","Tumia tovuti hii kuomba kazi. Usitume pesa au taarifa za benki kwa mtu anayeahidi kazi au usaili.","Postulez sur ce portail. Ne donnez ni argent ni coordonnées bancaires en échange d’un emploi ou d’un entretien."),
    type:t("Contract type","Aina ya ajira","Contrat"), place:t("Workplace","Mahali pa kazi","Mode de travail"),
    country:t("Country","Nchi","Pays"), clear:t("Clear filters","Ondoa vichujio","Réinitialiser"),
    latest:t("Newest first","Mpya kwanza","Plus récents"), soon:t("Closing soon","Zinafungwa karibuni","Clôture proche"),
    fresh:t("New","Mpya","Nouveau"), sort:t("Sort by","Panga kwa","Trier par"),
    all:t("All","Zote","Tous"), saved:t("Saved jobs","Nafasi zilizohifadhiwa","Postes enregistrés"),
    save:t("Save job","Hifadhi nafasi","Enregistrer"), remove:t("Unsave","Ondoa","Retirer"),
    share:t("Share","Shiriki","Partager"), copied:t("Link copied","Kiungo kimenakiliwa","Lien copié"),
    prev:t("Previous","Nyuma","Précédent"), next:t("Next","Endelea","Suivant"),
    applied:t("Already applied","Umetuma ombi","Déjà postulé"),
    steps:[t("Profile","Wasifu","Profil"),t("Experience","Uzoefu","Expérience"),t("Questions","Maswali","Questions"),t("CV","CV","CV"),t("Review","Hakiki","Vérifier")],
    letter:t("Cover letter","Barua ya maombi","Lettre de motivation"),
    draft:t("Save draft","Hifadhi rasimu","Enregistrer le brouillon"),
    resume:t("Continue draft","Endelea na rasimu","Reprendre"),
    stored:t("Draft saved. Attach your CV again when you return.","Rasimu imehifadhiwa. Ambatisha wasifu tena unaporudi.","Brouillon enregistré. Joignez de nouveau votre CV à votre retour."),
    alert:t("Email me new vacancies","Nitumie nafasi mpya kwa barua pepe","Recevoir les offres par courriel"),
    stop:t("Stop vacancy emails","Sitisha barua za nafasi mpya","Arrêter les alertes"),
    alertHelp:t("All new roles, sent to the email on your account. Turn off alerts anytime in your dashboard.","Nafasi zote mpya zitatumwa kwa barua pepe ya akaunti yako. Zima arifa kwenye dashibodi wakati wowote.","Toutes les nouvelles offres à l’adresse de votre compte. Désactivez les alertes dans votre espace à tout moment."),
    wait:t("Check back for new vacancies.","Rudi tena kuona nafasi mpya.","Revenez consulter les prochaines offres."),
    overview:t("Role overview","Muhtasari wa nafasi","Aperçu du poste"),
    min:t("Minimum characters","Idadi ya chini ya herufi","Caractères minimum"),
    closed:t("Closed","Imefungwa","Clôturé"),
  };
}
