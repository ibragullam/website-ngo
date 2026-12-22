"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyAddress({address, label, copied, failed}: {
  address:string; label:string; copied:string; failed:string;
}) {
  const [status, setStatus] = useState("");
  return <>
    <button type="button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(address);
        setStatus(copied);
      } catch {
        setStatus(failed);
      }
    }}>
      {status === copied ? <Check aria-hidden size={17}/> : <Copy aria-hidden size={17}/>}
      {label}
    </button>
    <span role="status">{status}</span>
  </>;
}
