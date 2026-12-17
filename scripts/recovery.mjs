// Requires Node, tar, PostgreSQL client tools, and separately injected credentials.
import {createHash,createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {createReadStream,createWriteStream} from "node:fs";
import {mkdir,readFile,writeFile,realpath,lstat} from "node:fs/promises";
import {pipeline} from "node:stream/promises";
import {spawn} from "node:child_process";
import {join,isAbsolute,relative,sep} from "node:path";
import {once} from "node:events";
const e=process.env;
const requireValue=k=>{if(!e[k])throw Error(k);return e[k]};
const runId=new Date().toISOString().replace(/[:.]/g,"-")+"-"+randomBytes(4).toString("hex");
const output=(p)=>createWriteStream(p,{mode:0o600,flags:"wx"});
async function digest(p){
 const hash=createHash("sha256");
 for await(const chunk of createReadStream(p))hash.update(chunk);
 return hash.digest("hex");
}
async function run(){
 const key=requireValue("BACKUP_KEY_HEX");
 if(!/^[a-f0-9]{64}$/i.test(key))throw Error();
 const secret=Buffer.from(key,"hex");
 const root=await realpath(requireValue("RECOVERY_ROOT"));
 const dir=join(root,runId);
 const action=process.argv[2];
 const env={...e};
 delete env.BACKUP_KEY_HEX;
 const start=(name,args)=>spawn(name,args,{env,windowsHide:true,stdio:["ignore","pipe","ignore"]});
 const check=async child=>{if((await once(child,"exit"))[0]!==0)throw Error()};
 if(action==="backup"){
  const sources={public:"MEDIA_ROOT",resumes:"RESUME_ROOT",documents:"DOCUMENT_ROOT",config:"CONFIG_ROOT"};
  const paths={};
  for(const [label,k] of Object.entries(sources)){
   const p=await realpath(requireValue(k)),rel=relative(p,root);
   if((!isAbsolute(rel)&&rel!==".."&&!rel.startsWith(".."+sep))||!(await lstat(p)).isDirectory())throw Error();
   paths[label]=p;
  }
  requireValue("PGDATABASE");requireValue("PGHOST");requireValue("PGUSER");
  await mkdir(dir,{mode:0o700});
  const meta={};
  for(const label of ["db",...Object.keys(paths)]){
   const file=join(dir,label+".enc");
   const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",secret,iv);
   cipher.setAAD(Buffer.from(runId+label));
   const child=label==="db"?start(join(e.PG_BIN||"","pg_dump"),["--no-password","-Fc"]):start("tar",["-cf","-","-C",paths[label],"."]);
   await Promise.all([check(child),pipeline(child.stdout,cipher,output(file))]);
   meta[label]={iv:iv.toString("hex"),tag:cipher.getAuthTag().toString("hex"),sha256:await digest(file)};
  }
  await writeFile(join(dir,"complete.json"),JSON.stringify({runId,meta}),{flag:"wx",mode:0o600});
 }else if(action==="unpack"){
  const source=await realpath(requireValue("SNAPSHOT"));
  const manifest=JSON.parse(await readFile(join(source,"complete.json"),"utf8"));
  await mkdir(dir,{mode:0o700});
  for(const label of ["db","public","resumes","documents","config"]){
   const input=join(source,label+".enc"),part=manifest.meta[label];
   if(await digest(input)!==part.sha256)throw Error();
   const decipher=createDecipheriv("aes-256-gcm",secret,Buffer.from(part.iv,"hex"));
   decipher.setAAD(Buffer.from(manifest.runId+label));
   decipher.setAuthTag(Buffer.from(part.tag,"hex"));
   const out=join(dir,label+(label==="db"?".dump":".tar"));
   await pipeline(createReadStream(input),decipher,output(out));
  }
  await writeFile(join(dir,"verified"),manifest.runId,{flag:"wx",mode:0o600});
 }else throw Error();
 console.log(JSON.stringify({runId,action,ok:true}));
}
run().catch(()=>{console.error(JSON.stringify({runId,ok:false}));process.exitCode=1});
