import {mkdtempSync,mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join,resolve} from "node:path";
import {randomBytes} from "node:crypto";
import assert from "node:assert/strict";
const db=new URL(process.env.QA_DATABASE_URL);
assert.equal(db.host,"127.0.0.1:55486");
assert.equal(db.username,"ngoqa");
assert.equal(db.pathname,"/postgres");
const root=mkdtempSync(resolve(".private","verify-"));
const env={...process.env,PGHOST:"127.0.0.1",PGPORT:"55486",PGUSER:"ngoqa",PGDATABASE:"postgres",
 PGPASSWORD:decodeURIComponent(db.password),BACKUP_KEY_HEX:randomBytes(32).toString("hex"),RECOVERY_ROOT:root};
for(const role of ["MEDIA_ROOT","DOCUMENT_ROOT","CONFIG_ROOT","RESUME_ROOT"]){
 const p=root+"-"+role;mkdirSync(p);writeFileSync(join(p,"fixture"),role);env[role]=p;
}
const call=(name,args)=>execFileSync(name,args,{env,windowsHide:true,encoding:"utf8",stdio:["ignore","pipe","pipe"]});
const action=a=>join(root,JSON.parse(call(process.execPath,["scripts/recovery.mjs",a])).runId);
env.SNAPSHOT=action("backup");
const out=action("unpack");
for(const [label,role] of Object.entries({public:"MEDIA_ROOT",resumes:"RESUME_ROOT",documents:"DOCUMENT_ROOT",config:"CONFIG_ROOT"})){
 const dir=join(out,label);mkdirSync(dir);
 call("tar",["-xf",join(out,label+".tar"),"-C",dir]);
 assert.equal(readFileSync(join(dir,"fixture"),"utf8"),role);
}
const target="rehearsal_"+randomBytes(6).toString("hex");
call(join(env.PG_BIN,"createdb"),["--template=template0",target]);
call(join(env.PG_BIN,"pg_restore"),["-1","--no-owner","--no-privileges","-d",target,join(out,"db.dump")]);
const query=(name,sql)=>call(join(env.PG_BIN,"psql"),["-XAt","-d",name,"-c",sql]).trim();
const names=query("postgres","SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename").split(/\s+/);
assert.ok(names.length>0&&names.every(n=>/^\w+$/.test(n)));
const sql=names.map(n=>'SELECT count(*) FROM public."'+n+'"').join(";");
assert.equal(query("postgres",sql),query(target,sql));
env.BACKUP_KEY_HEX=randomBytes(32).toString("hex");
assert.throws(()=>action("unpack"));
console.log({target,tables:names.length,files:4,wrongKeyRejected:true});
