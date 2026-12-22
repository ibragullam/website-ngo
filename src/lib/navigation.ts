import type { Locale } from "./locales";

export type Entry = {path:string; label:Record<Locale,string>};
export const navigation: (Entry & {children:Entry[]})[] = [
  {path:"",label:{"en":"Home","sw":"Mwanzo","fr":"Accueil"},children:[]},
  {path:"who-we-are",label:{"en":"Who We Are","sw":"Sisi ni Nani","fr":"Qui sommes-nous"},children:[
    {"path":"who-we-are/about-us","label":{"en":"About Us","sw":"Kuhusu Sisi","fr":"À propos"}},
    {"path":"who-we-are/mission-vision","label":{"en":"Mission & Vision","sw":"Dhamira na Maono","fr":"Mission et vision"}},
    {"path":"who-we-are/core-values","label":{"en":"Our Core Values","sw":"Maadili Yetu","fr":"Nos valeurs"}},
    {"path":"who-we-are/leadership-governance","label":{"en":"Leadership & Governance","sw":"Uongozi na Utawala","fr":"Direction et gouvernance"}},
    {"path":"who-we-are/history","label":{"en":"Our History","sw":"Historia Yetu","fr":"Notre histoire"}}
  ]},
  {path:"what-we-do",label:{"en":"What We Do","sw":"Tunachofanya","fr":"Nos activités"},children:[
    {"path":"what-we-do/our-approach","label":{"en":"Our Approach","sw":"Mbinu Yetu","fr":"Notre approche"}},
    {"path":"what-we-do/programs","label":{"en":"Programs & Services","sw":"Programu na Huduma","fr":"Programmes et services"}},
    {"path":"what-we-do/strategic-pillars","label":{"en":"Strategic Pillars","sw":"Nguzo za Mkakati","fr":"Piliers stratégiques"}},
    {"path":"what-we-do/partnerships","label":{"en":"Partnerships","sw":"Ushirikiano","fr":"Partenariats"}},
    {"path":"what-we-do/safeguarding","label":{"en":"Safeguarding","sw":"Ulinzi na Usalama","fr":"Protection des personnes"}}
  ]},
  {path:"projects",label:{"en":"Our Projects","sw":"Miradi Yetu","fr":"Nos projets"},children:[
    {"path":"projects","label":{"en":"All Projects","sw":"Miradi Yote","fr":"Tous les projets"}},
    {"path":"projects/ongoing","label":{"en":"Ongoing Projects","sw":"Miradi Inayoendelea","fr":"Projets en cours"}},
    {"path":"projects/completed","label":{"en":"Completed Projects","sw":"Miradi Iliyokamilika","fr":"Projets terminés"}},
    {"path":"projects/locations","label":{"en":"Project Locations","sw":"Maeneo ya Miradi","fr":"Zones de projet"}}
  ]},
  {path:"impact",label:{"en":"Our Impact","sw":"Matokeo Yetu","fr":"Notre impact"},children:[
    {"path":"impact/statistics","label":{"en":"Impact Statistics","sw":"Takwimu za Matokeo","fr":"Indicateurs d’impact"}},
    {"path":"impact/success-stories","label":{"en":"Success Stories","sw":"Hadithi za Mafanikio","fr":"Témoignages"}},
    {"path":"impact/annual-reports","label":{"en":"Annual Reports","sw":"Ripoti za Mwaka","fr":"Rapports annuels"}}
  ]},
  {path:"work-with-us",label:{"en":"Work With Us","sw":"Fanya Kazi Nasi","fr":"Nous rejoindre"},children:[
    {"path":"work-with-us/careers","label":{"en":"Careers","sw":"Ajira","fr":"Carrières"}},
    {"path":"work-with-us/procurement","label":{"en":"Procurement & Consultancies","sw":"Zabuni na Ushauri","fr":"Marchés et conseil"}}
  ]},
  {path:"media",label:{"en":"Media Centre","sw":"Kituo cha Habari","fr":"Espace médias"},children:[
    {"path":"media/news","label":{"en":"Latest News","sw":"Habari za Hivi Punde","fr":"Actualités"}},
    {"path":"media/events","label":{"en":"Events","sw":"Matukio","fr":"Événements"}},
    {"path":"media/photo-gallery","label":{"en":"Photo Gallery","sw":"Picha","fr":"Galerie photos"}},
    {"path":"media/video-gallery","label":{"en":"Video Gallery","sw":"Video","fr":"Vidéothèque"}},
    {"path":"media/newsletters","label":{"en":"Newsletters","sw":"Vijarida","fr":"Lettres d’information"}},
    {"path":"media/publications","label":{"en":"Publications","sw":"Machapisho","fr":"Publications"}}
  ]},
  {path:"contact",label:{"en":"Contact","sw":"Mawasiliano","fr":"Contact"},children:[]},
  {path:"site-map",label:{en:"Site map",sw:"Ramani ya tovuti",fr:"Plan du site"},children:[]},
  {path:"staff-hub",label:{"en":"Staff Hub","sw":"Wafanyakazi","fr":"Accès équipe"},children:[]},
  {path:"donate",label:{"en":"Donate","sw":"Changia","fr":"Donner"},children:[]},
];
export const entries = navigation.flatMap(group=>[group,...group.children.filter(c=>c.path!==group.path)]);
export const entry = (path:string)=>entries.find(item=>item.path===path);
export function urlFor(locale:Locale,path:string){
  return path==="staff-hub"?"/staff-hub":"/"+locale+(path?"/"+path:"");
}
export const collections:Record<string,string>={
  projects:"project", "impact/success-stories":"story","media/events":"event",
  "work-with-us/consultancies":"consultancy","work-with-us/tenders":"tender",
  "media/publications":"publication","impact/annual-reports":"report"
};
export const reserved = new Set(["ongoing","completed","locations","apply","new","edit","preview","admin","api","auth","dashboard","staff-hub"]);
export function validSlug(slug:string){
  return slug.length<=180 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !reserved.has(slug);
}
export function pagePath(slug:string){
  for(const [section,prefix] of Object.entries(collections)){
    if(slug.startsWith(prefix+"-"))return section+"/"+slug.slice(prefix.length+1);
  }
  if(slug.startsWith("section-")&&["ongoing","completed","locations"].includes(slug.slice(8)))return "projects/"+slug.slice(8);
  return entries.find(e=>e.path.includes("/")&&e.path.endsWith("/"+slug))?.path??slug;
}
export function validPageSlug(slug:string){
  const path=pagePath(slug);
  return validSlug(slug)&&slug!=="procurement"&&!["about","careers","contact","news","programs","about-us"].includes(slug)
    && !navigation.some(n=>n.path===slug) && (!path.includes("/")||!!entry(path)||validSlug(path.split("/").at(-1)!))
    && !Object.values(collections).some(prefix=>slug.startsWith(prefix+"-")&&!validSlug(slug.slice(prefix.length+1)));
}

function section(path: string) {
  return navigation.find(item => item.path === path)!;
}


function menuLink(path:string,en:string,sw:string,fr:string):Entry{
  return {path,label:{en,sw,fr}};
}
export const headerMenus: {id:string; label:Entry["label"]; links:Entry[]}[] = [
  {id:"about",label:entry("who-we-are/about-us")!.label, links:[
    menuLink("who-we-are","Our Organization","Shirika Letu","Notre organisation"),
    entry("who-we-are/mission-vision")!, entry("who-we-are/core-values")!,
    entry("who-we-are/history")!, entry("who-we-are/leadership-governance")!
  ]},
  {id:"work",label:{en:"Our Work",sw:"Kazi Yetu",fr:"Nos actions"},links:[
    entry("what-we-do/programs")!,
    menuLink("what-we-do/our-approach","Approach & Training","Mbinu na Mafunzo","Approche et formation"),
    menuLink("projects","Projects & Locations","Miradi na Maeneo","Projets et territoires"),
    menuLink("impact","Impact & Success Stories","Matokeo na Mafanikio","Impact et t\u00e9moignages"),
    entry("what-we-do/partnerships")!,
    entry("what-we-do/safeguarding")!
  ]},
  {id:"media",label:{en:"Media & Resources",sw:"Habari na Rasilimali",fr:"Médias et ressources"},links:[
    menuLink("media/news","News & Events","Habari na Matukio","Actualités et événements"),
    menuLink("media/photo-gallery","Multimedia Gallery","Picha na Video","Galerie multimédia"),
    entry("media/newsletters")!,
    menuLink("media/publications","Reports & Publications","Ripoti na Machapisho","Rapports et publications")
  ]},
  {id:"opportunities",label:{en:"Opportunities",sw:"Fursa",fr:"Opportunités"},links:section("work-with-us").children}
];
export const headerActions = ["contact", "donate"].map(section);
export function activeLink(path:string){
  if(path==="what-we-do")return "what-we-do/programs";
  if(/^work-with-us\/(tenders|consultancies)(\/|$)/.test(path))return "work-with-us/procurement";
  if(path==="what-we-do/our-approach"||path==="what-we-do/partnerships"||path==="what-we-do/safeguarding"||path==="who-we-are/leadership-governance")return path;
  if(path==="impact/annual-reports"||path.startsWith("impact/annual-reports/"))return "media/publications";
  if(path==="media/video-gallery")return "media/photo-gallery";
  if(path.startsWith("media/events"))return "media/news";
  const links = [...headerMenus.flatMap(menu=>menu.links), ...headerActions];
  return links.filter(x=>path===x.path || path.startsWith(x.path+"/"))
    .sort((a,b)=>b.path.length-a.path.length)[0]?.path;
}
