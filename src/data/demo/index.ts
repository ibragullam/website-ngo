import "server-only";
import type {Feature} from "@/components/site/library";

export const heroes=[
  ["Empowering communities.","Transforming futures.","Practical skills, stronger businesses and more choices for communities across Tanzania.",1672],
  ["Local enterprise.","Shared opportunity.","From the first sale to the next apprentice, small businesses can create work close to home.",8],
  ["Growing skills.","Building resilience.","See how farmers test new ideas together, from managing water to planning the next harvest.",5],
] as const;
export const metrics=[
  ["125,000+","People empowered"],["48,500+","Enterprises supported"],["32","Projects implemented"],["12","Regions reached"],["620","Mentors trained"],["185","Savings groups"]
];
export const partners=["Development Partner A","Community Partner B","Innovation Partner C","Education Partner D","Sustainability Partner E","Enterprise Partner F","Research Partner G","Training Partner H"];
export const places=["Arusha","Dar es Salaam","Dodoma","Morogoro","Tanga","Mwanza","Kilimanjaro","Singida"];
export const photos=["Tailor sewing a garment","Two adults practising laptop skills","Fields below a mountain","Discussion under a tree","Keeping a ledger","Seedlings at a nursery","Carpenter at a workbench","Technician connecting a solar panel","Choosing fabric in a shop","Fishing boats by the shore","Grower holding beans","Market stalls from above"];
const rows=(kind:string,list:[string,string,number,string?][]):Feature[]=>list.map(([title,summary,image,body])=>({kind,title,summary,image,alt:photos[image],body}));
export const programs=rows("Program",[
 ["Entrepreneurship & Business Development","Mentors help shop owners price their products, test new ideas and plan their next investment.",0],
 ["Economic Empowerment","Savings circles bring neighbours together to set savings goals and compare sources of credit.",4],
 ["Skills Development","Short practical courses connect young adults with local workshops and digital tools.",1],
 ["Climate Resilience & Sustainability","Farmers test soil cover, water storage and seed varieties in demonstration plots.",5],
 ["Community Partnerships","Village groups and local businesses plan shared facilities and training sessions.",3],
 ["Access to Markets","Producers compare transport costs and coordinate deliveries to buyers.",11]
]);
export const projects:Feature[]=rows("Project",[
 ["Women Enterprise Development Initiative","Women running small businesses pair up with local mentors to plan stock and manage cash flow.",8,"Each participant keeps a four-week sales diary. At the next meeting, pairs compare which products sold and decide whether a joint fabric order makes sense."],
 ["Youth Skills and Innovation Programme","Young adults build a digital portfolio and practise pitching a service to a customer.",1,"A weekly open lab pairs participants with a local business. Teams test their first brief, collect feedback and show their finished work at a community exhibition."],
 ["Rural Community Resilience Project","Growers tried low-cost water collection and shared dry-season planting plans.",5,"After the last harvest, the group compared seed costs, water use and the time needed to tend each plot. A local nursery took over the practice beds."],
 ["Seed to Market","Growers compare bean varieties and pool deliveries to nearby markets.",10],
 ["Coastal Enterprise Network","Fish traders tested an order book for shared transport and ice purchases.",9],
 ["Solar Skills Studio","Apprentices work through supervised equipment checks and service planning.",7],
 ["Harvest Learning Circles","Neighbouring farms shared field notes and tested rotating crops.",2],
 ["Workshop Exchange","Local carpenters host learners for a series of practical design briefs.",6]
]).map((item,i)=>({...item,region:places[i],status:[2,4,6].includes(i)?"Completed":"Ongoing",kind:["Enterprise","Skills","Climate","Enterprise","Enterprise","Skills","Climate","Skills"][i]}));
export const stories=rows("Story",[
 ["A second sewing machine","A tailor’s first big order made a problem clear. She could buy fabric or pay for help, but she couldn’t do both at once.",0,"At a business circle, she practised asking for a deposit. The next customer agreed to pay for materials up front. She set aside part of each payment until she could buy a second machine and share the work with an apprentice."],
 ["A first brief, close to home","Two friends built their first online catalogue for a neighbourhood stall.",1,"They began with ten products and one borrowed laptop. A week of customer questions showed them that a clear price list mattered more than a complicated ordering form."],
 ["The nursery everyone could use","A shared plot gave families room to try new planting methods.",5,"Neighbours divided the watering schedule and marked the beds with coloured stones. At the end of the season they could see which seedlings survived the longest dry spell."],
 ["Making room at the workbench","A small workshop changed its routine to welcome new learners.",6,"The carpenter split a large order into small practice tasks. New apprentices made samples and compared them before starting the final pieces."],
 ["A boat shared by three stalls","Traders found that separate trips were eating into their earnings.",9,"The group compared their weekly orders and agreed on two shared collection days, leaving more time to sell at the market."],
 ["Keeping the harvest local","A group of farmers compared notes about unsold beans.",10,"They tested smaller packages at a nearby market. Shoppers could buy just enough for a meal, and growers could plan their next delivery."],
]);
export const news=rows("News",[
 ["Community enterprise workshop closes with a market day","Participants tested their pricing plans with visiting stallholders.",11],
 ["New digital skills intake announced","The next training cycle pairs learners with a local shop.",1],
 ["Saving water in the nursery","Growers compared mulching methods during an open field day.",5],
 ["New mentors join the workshop network","Tradespeople shared a set of introductory exercises.",6],
 ["Producers test a shared order book","A first trial connects three farming groups to market traders.",4],
 ["Women-led shops share buying plans","Fabric sellers modelled the cost of ordering together.",8],
 ["Apprentices showcase solar skills","A practical demonstration completed the training term.",7],
 ["Village groups choose new priorities","A listening session focused on access to tools.",3],
 ["Coastal market exchange wraps up","Small traders compared delivery schedules.",9],
 ["Seed library opens for the season","Growers presented locally selected varieties.",10]
]).map((x,i)=>({...x,date:"2026-"+String(10-i).padStart(2,"0")+"-14"}));
export const events=rows("Event",[
 ["Sustainable development forum","Community groups compare project designs at a roundtable.",3],
 ["Community innovation exhibition","New entrepreneurs display their first prototypes.",6],
 ["Market planning clinic","A practical session on pricing and bookkeeping.",4],
 ["Skills open day","Visit a training studio through a guided introduction.",1],
 ["Seed exchange","A day of demonstrations for smallholder growers.",5]
]).map((x,i)=>({...x,date:["2027-04-08","2027-02-10","2026-09-22","2026-06-02","2026-03-11"][i]}));
export const gallery:Feature[]=photos.map((title,image)=>({kind:"Photo",title,image,alt:title,summary:"AI-generated illustration. No person shown is an identified participant."})).concat([0,1,5,9].map(image=>({kind:"Video",title:photos[image],image,alt:photos[image],summary:"Video storyboard only. No recording or playback is available."})));
export const resources:Feature[]=[
 ...Array.from({length:5},(_,i)=>({title:"Annual Impact Report "+(2025-i),kind:"Report",year:String(2025-i),summary:"A sample contents page covering enterprise activity, learning outcomes and project locations."})),
 ...["Market days","Tools for learning","Seeds and soil","Local trade","Workshop notes","Coastal livelihoods"].map((theme,i)=>({title:"Community newsletter · "+theme,kind:"Newsletter",year:String(2026-Math.floor(i/2)),summary:"A sample issue with a field note, a learning activity and a community calendar."})),
 ...["Entrepreneurship programme overview","Sustainable livelihoods research brief","Savings group handbook","Practical mentoring guide","Market access study","Climate learning notes"].map((title,i)=>({title,kind:"Publication",year:String(2025-i%3),summary:"An illustrative outline for facilitators, with session objectives, discussion prompts and further reading."}))
];
export const opportunities:Feature[]=Object.entries({
 Career:["ICT Officer","Monitoring and Evaluation Officer","Project Coordinator","Finance Assistant","Community Facilitator"],
 Consultancy:["Baseline assessment","Training curriculum review","Market systems analysis"],
 Tender:["Supply of ICT equipment","Workshop materials","Transport services","Printing services"]
}).flatMap(([kind,list])=>list.map(title=>({title,kind,summary:"Fictional listing for layout review. No applications, bids or enquiries are accepted."})));
export const leadership:Feature[]=["Board Chair","Executive Director","Program Director","Finance Lead","Learning Lead","Partnerships Lead"].map((role,i)=>({title:["Amani K.","Imani T.","Neema R.","Baraka L.","Rehema S.","Zuri M."][i],kind:role,summary:["Chairs independent oversight meetings.","Coordinates the management team.","Oversees project delivery.","Reviews budgets and controls.","Coordinates evaluation and feedback.","Works with community organizations."][i]}));

export const slideCopy={
 en:heroes,
 sw:[
  ["Tunawezesha jamii.","Tunajenga mustakabali.","Ujuzi wa vitendo na biashara imara huongeza fursa kwa jamii nchini Tanzania.",1672],
  ["Biashara za hapa.","Fursa za pamoja.","Kuanzia mauzo ya kwanza hadi mafunzo ya vitendo, biashara ndogo zinaweza kuunda ajira karibu na nyumbani.",8],
  ["Ujuzi mpya.","Jamii imara.","Ona jinsi wakulima wanavyojaribu mbinu mpya za kutumia maji na kupanga mavuno.",5]
 ],
 fr:[
  ["Des communautés fortes.","Un avenir partagé.","Des compétences pratiques et des entreprises solides pour élargir les choix des communautés en Tanzanie.",1672],
  ["Entreprendre ici.","Grandir ensemble.","De la première vente au premier apprenti, les petites entreprises créent des emplois de proximité.",8],
  ["Apprendre ensemble.","Mieux cultiver.","Des agriculteurs testent des idées pour gérer l’eau et préparer la prochaine récolte.",5]
 ]
} as const;
