import type { Profile } from "./profile";

async function pdfText(data: Uint8Array) {
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = "/api/resume-reader?v=" + pdf.version;
  const task = pdf.getDocument({data,disableFontFace:true, useSystemFonts:false});
  const timer = setTimeout(() => void task.destroy(), 20000);
  try {
    const doc = await task.promise;
    let text = "";
    for (let i=1; i<=Math.min(6,doc.numPages); i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      for (const item of content.items) {
        if ("str" in item) text += item.str + (item.hasEOL ? "\n" : " ");
        if (text.length > 80000) return text;
      }
      text += "\n";
    }
    return text;
  } finally {
    clearTimeout(timer);
    await task.destroy();
  }
}

async function officeText(bytes: Uint8Array, odt: boolean) {
  const {unzipSync,strFromU8} = await import("fflate");
  const name = odt ? "content.xml" : "word/document.xml";
  let found = false;
  const archive = unzipSync(bytes,{filter(entry){
    if (found || entry.name !== name || entry.originalSize > 4_000_000) return false;
    found = true;
    return true;
  }});
  const xml = strFromU8(archive[name]);
  if (/<!DOCTYPE/i.test(xml)) return "";
  const doc = new DOMParser().parseFromString(xml,"application/xml");
  return Array.from(doc.getElementsByTagNameNS("*","p")).map(p=>p.textContent).join("\n");
}

async function docText(bytes: Uint8Array) {
  const cfb = await import("cfb");
  const file = cfb.read(bytes,{type:"array"});
  const stream = (name:string) => new Uint8Array(cfb.find(file,name)?.content ?? []);
  const word = stream("WordDocument");
  const fib = new DataView(word.buffer);
  const table = stream(fib.getUint16(10,true) & 512 ? "1Table" : "0Table");
  // Word 97–2003 stores text runs in the CLX piece table.
  const view = new DataView(table.buffer);
  let offset = fib.getUint32(418,true);
  while (table[offset] === 1) offset += 3 + view.getUint16(offset+1,true);
  if (table[offset] !== 2) return "";
  const count = (view.getUint32(offset+1,true)-4)/12;
  if (!Number.isInteger(count) || count < 1 || count > 10000) return "";
  const cp = offset+5;
  let result = "";
  for (let i=0;i<count && result.length<80000;i++) {
    const length = view.getUint32(cp+4*i+4,true)-view.getUint32(cp+4*i,true);
    const fc = view.getUint32(cp+4*(count+1)+8*i+2,true);
    const compressed = fc & 0x40000000;
    const start = (fc & 0x3fffffff)/(compressed ? 2 : 1);
    const end = start+Math.min(length,80000)*(compressed ? 1 : 2);
    if (length<0 || end>word.length) break;
    result += new TextDecoder(compressed ? "windows-1252" : "utf-16le").decode(word.subarray(start,end));
  }
  return result;
}

export function extractProfile(text: string) {
  const lines = text.slice(0,80000).split(/[\r\n]+/).map(l=>l.trim()).filter(Boolean);
  const result: Partial<Profile> = {};
  const labelled = (label:string) => {
    const pattern = new RegExp("^(?:"+label+")\\s*[:–-]\\s*(.+)$","iu");
    return lines.find(l=>pattern.test(l))?.match(pattern)?.[1]?.trim();
  };
  const name = labelled("full name|name|nom complet|jina kamili") ??
    lines.slice(0,3).find(l=>/^[\p{L}.'’-]+(?: +[\p{L}.'’-]+){1,3}$/u.test(l) && !/curriculum|vitae|résumé|resume|profile|contact|education/i.test(l));
  if (name) {
    const parts = name.split(/\s+/);
    result.firstName = parts.shift();
    result.lastName = parts.pop();
    result.middleName = parts.join(" ");
  }
  result.email = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0];
  result.phone = labelled("phone|telephone|mobile|tel|simu|téléphone") ??
    lines.find(l=>/^\+[\d ()-]{8,25}$/.test(l));
  result.address = labelled("address|location|anwani|adresse");
  result.nationality = labelled("nationality|uraia|nationalité");
  result.birthCountry = labelled("country of birth|nchi ya kuzaliwa|pays de naissance");
  result.education = labelled("education|qualification|elimu|formation") ??
    lines.find(l=>/\b(bachelor|master|diploma|degree|phd)\b/i.test(l));
  result.currentOrganisation = labelled("current (employer|organisation|organization)|employer");
  result.currentPosition = labelled("current (position|role)|job title");
  result.previousOrganisation = labelled("previous (employer|organisation|organization)");
  result.previousPosition = labelled("previous (position|role)");
  return result;
}

export async function readResume(file:File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase();
  let text = "";
  if (ext === "pdf") text = await pdfText(bytes);
  else if (ext === "doc") text = await docText(bytes);
  else if (ext === "rtf") text = new TextDecoder("windows-1252").decode(bytes)
    .replace(/\\(?:par|line)\b/g,"\n").replace(/\\u(-?\d+)\??/g,(_,n)=>String.fromCharCode(Number(n)))
    .replace(/\\[a-z]+-?\d* ?|[{}]/gi,"");
  else text = await officeText(bytes,ext === "odt");
  return extractProfile(text);
}
