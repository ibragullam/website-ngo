export const projects = [
  {id:"new-gunvor",path:"projects/new-gunvor",title:"Working Together for Change (New Gunvor)"},
  {id:"inua-hilt-iv",path:"projects/inua-hilt-iv",title:"Improving Net Worth of Underserved Actors (INUA/HILT IV Project)"},
  {id:"future-entr",title:"The Future Entrepreneurs (Future Entr)"},
  {id:"fid",title:"Working Together for Change (FID Project)"},
  {id:"ftf",path:"projects/ftf",title:"FTF: The Building Livelihoods Project"},
  {id:"rural-women",title:"Empowering Rural Women Entrepreneurs"},
  {id:"scaling-up",title:"The Scaling Up Rural Entrepreneurs Project"},
  {id:"digital-enterprises-ii",title:"Empower Young Generations with Digital Enterprises – Phase II"},
  {id:"breaking-barriers",title:"Breaking Barriers in Building Businesses in Arusha"}
];

export function projectFor(page:{slug:string;title:string}){
  const key=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,"");
  return projects.find(p=>key(page.title)===key(p.title)||
    ["project-","project-ongoing-","project-completed-"].some(prefix=>page.slug===prefix+p.id));
}
