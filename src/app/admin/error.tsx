"use client";

import Link from "next/link";
import { useTransition } from "react";

export default function AdminError({retry,error}: {retry:()=>void;error:Error & {digest?:string}}) {
  const [pending,start] = useTransition();
  return <main className="state-page">
    <h1>We couldn’t load this workspace</h1>
    <p role="alert">Check your connection and try again. If you just submitted a change, check its status before submitting it again.</p>
    {error.digest && <p>Reference for support: <code>{error.digest}</code></p>}
    <button type="button" disabled={pending} onClick={()=>start(retry)}>{pending?"Retrying…":"Try again"}</button>
    <Link href="/admin">Return to administration</Link>
  </main>;
}
