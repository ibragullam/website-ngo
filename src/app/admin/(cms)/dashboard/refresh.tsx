"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function DashboardRefresh({timestamp}:{timestamp:string}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return <div>
    <span role="status">{pending ? "Refreshing dashboard…" : "Updated "+timestamp+" EAT"}</span>
    <button type="button" disabled={pending} onClick={()=>start(()=>router.refresh())}>
      <RefreshCw aria-hidden size={16}/> Refresh
    </button>
  </div>;
}
