// Restore rehearsal only. Accept the disposable fixture and create a fresh target every time.
import assert from "node:assert/strict";
import {randomBytes,createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import pg from "pg";

const url=new URL(process.env.QA_DATABASE_URL);
assert.equal(url.host,"127.0.0.1:55486");
assert.equal(url.username,"ngoqa");
assert.equal(url.pathname,"/postgres");
assert.equal(url.protocol,"postgresql:");
assert.equal(url.search,"");
const target="rehearsal_"+randomBytes(8).toString("hex");
const dir=join(".private",target);
mkdirSync(dir,{mode:0o700});
const archive=join(dir,"backup.dump");
function run(name,args){
  const env={PGPASSWORD:decodeURIComponent(url.password),PATH:process.env.PATH,SystemRoot:process.env.SystemRoot};
  execFileSync(join(process.env.PG_BIN||"",name+(process.platform==="win32"?".exe":"")),
    ["--host","127.0.0.1","--port","55486","--username","ngoqa","--no-password",...args],
    {env,windowsHide:true,stdio:"ignore"});
}
async function inventory(database){
  const client=new pg.Client({host:"127.0.0.1",port:55486,user:"ngoqa",password:decodeURIComponent(url.password),database});
  await client.connect();
  try{
    await client.query("BEGIN READ ONLY");
    const tables=await client.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename");
    const rows=[];
    for(const {tablename:name} of tables.rows){
      assert.match(name,/^\w+$/);
      const result=await client.query('SELECT count(*) AS n FROM public."'+name+'"');
      rows.push([name,result.rows[0].n]);
    }
    assert.ok(rows.length>0);
    return rows;
  }finally{await client.end()}
}
const initial=await inventory("postgres");
const start=Date.now();
run("pg_dump",["--format=custom","--file",archive,"postgres"]);
const digest=createHash("sha256").update(readFileSync(archive)).digest("hex");
writeFileSync(archive+".sha256",digest+"  backup.dump\n",{flag:"wx"});
run("createdb",["--template=template0",target]);
const restore=Date.now();
run("pg_restore",["--single-transaction","--exit-on-error","--no-owner","--no-privileges","--dbname",target,archive]);
assert.deepEqual(await inventory(target),initial);
console.log({target,tables:initial.length,backupMs:restore-start,restoreAndVerifyMs:Date.now()-restore});
