import "server-only";
import {cache} from "react";
import {prisma} from "@/lib/prisma";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {record,photos,type TrainingRecord,type Module} from "./model";

const lesson=(title:string,summary:string,detail:string,alt:string)=>({title,summary,detail,alt});
const defaults:Module[]=[
 {id:"savings",icon:"Savings",order:1,photo:photos[0],
 en:lesson("Savings and Mobilization","Members build a habit of saving regularly so they can buy supplies and invest in a business.","Members learn how small, regular contributions can add up to enough money to start or expand an enterprise. A consistent savings record can also help demonstrate creditworthiness.","Community members sit together for a discussion."),
 sw:lesson("Uwekaji na Uhamasishaji wa Akiba","Wanachama hujenga utamaduni wa kuweka akiba mara kwa mara ili kununua vifaa na kuwekeza katika biashara.","Wanachama hujifunza jinsi akiba ndogo za mara kwa mara zinavyoweza kuwasaidia kuanzisha au kupanua biashara. Historia ya kuweka akiba pia inaweza kuonyesha uwezo wa kulipa mkopo.","Wanajamii wameketi pamoja kujadiliana."),
 fr:lesson("Épargne et mobilisation","Les membres prennent l’habitude d’épargner régulièrement pour acheter du matériel et investir dans leur entreprise.","Les membres apprennent à constituer un capital par de petits versements réguliers pour créer ou développer leur entreprise. Un historique d’épargne peut aussi aider à démontrer leur solvabilité.","Des membres de la communauté discutent ensemble.")},
 {id:"value-chain",icon:"Chain",order:2,photo:photos[1],
 en:lesson("Value Chain Development","Members follow a product from producer to buyer and identify where their skills can add value.","They compare the skills needed to produce, process, transport and sell goods. They also explore how combining products from several producers can help them reach buyers who need larger quantities.","Growers show a selection of fresh vegetables outdoors."),
 sw:lesson("Maendeleo ya Mnyororo wa Thamani","Wanachama hufuatilia bidhaa kutoka kwa mzalishaji hadi kwa mnunuzi na kutambua jinsi ya kuongeza thamani kwa kutumia ujuzi wao.","Wanalinganisha ujuzi unaohitajika katika uzalishaji, usindikaji, usafirishaji na uuzaji. Pia hujifunza jinsi ya kukusanya bidhaa za wazalishaji kadhaa ili kuwafikia wanunuzi wanaohitaji kiasi kikubwa.","Wakulima wakionyesha mboga safi."),
 fr:lesson("Développement des chaînes de valeur","Les membres suivent le parcours d’un produit jusqu’à l’acheteur et repèrent où leurs compétences peuvent créer de la valeur.","Ils comparent les compétences nécessaires à la production, à la transformation, au transport et à la vente. Ils découvrent aussi comment regrouper les produits pour répondre à des commandes plus importantes.","Des producteurs présentent des légumes frais.")},
 {id:"enterprise",icon:"Enterprise",order:3,photo:photos[2],
 en:lesson("Enterprise Development","Members learn how to turn a business idea into a profitable enterprise and keep it growing.","The training covers three stages of running a business. Members consider what they need to get started, how to grow their sales and how to keep the business profitable as it expands.","An entrepreneur displays bottled sunflower oil and patterned fabric."),
 sw:lesson("Maendeleo ya Biashara","Wanachama hujifunza jinsi ya kugeuza wazo kuwa biashara yenye faida na kuiendeleza.","Mafunzo yanahusu hatua tatu za biashara. Wanachama huchunguza mahitaji ya kuanza biashara, jinsi ya kuongeza mauzo na namna ya kudumisha faida biashara inapokua.","Mjasiriamali akionyesha mafuta ya alizeti na kitenge."),
 fr:lesson("Développement des entreprises","Les membres apprennent à transformer une idée en entreprise rentable et à la faire grandir.","La formation aborde trois étapes de la vie d’une entreprise. Les membres étudient les moyens nécessaires au démarrage, les possibilités de développer les ventes et les façons de préserver la rentabilité.","Une entrepreneuse présente une bouteille d’huile de tournesol et un tissu imprimé.")},
 {id:"finance",icon:"Finance",order:4,photo:photos[3],
 en:lesson("Financial Management","Members learn to budget, plan investments and decide when borrowing makes sense for their business.","Members compare what they expect to earn with what they need to pay. They use that budget to weigh investment decisions, assess whether they can repay a loan and plan for upcoming bills.","Participants review paperwork together at a table."),
 sw:lesson("Usimamizi wa Fedha","Wanachama hujifunza kuandaa bajeti, kupanga uwekezaji na kuamua lini wanahitaji mkopo kwa biashara zao.","Wanachama hulinganisha mapato wanayotarajia na malipo wanayopaswa kufanya. Hutumia bajeti hiyo kutathmini uwekezaji, uwezo wa kulipa mkopo na jinsi ya kulipia gharama zijazo.","Washiriki wakipitia nyaraka pamoja mezani."),
 fr:lesson("Gestion financière","Les membres apprennent à établir un budget, à planifier leurs investissements et à décider quand emprunter.","Les membres comparent les recettes prévues aux dépenses à couvrir. Ce budget leur permet d’évaluer un investissement, leur capacité à rembourser un prêt et les factures à venir.","Des participants examinent des documents autour d’une table.")}
];

export const trainingData=cache(async()=>{
 const organizationId=await findCmsOrganizationId();
 const rows=await prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:"training:"}},select:{key:true,value:true}});
 const records=defaults.map((draft):TrainingRecord=>{
  const row=rows.find(r=>r.key==="training:"+draft.id);
  if(!row)return {draft,live:draft,status:"Published"};
  const saved=record.safeParse(row.value).data;
  if(saved&&saved.draft.id===draft.id&&(!saved.live||saved.live.id===draft.id))return saved;
  return {draft,status:"Unpublished",live:null};
 });
 const live=records.flatMap(r=>r.live?[r.live]:[]).sort((a,b)=>a.order-b.order);
 return {records,live};
});
