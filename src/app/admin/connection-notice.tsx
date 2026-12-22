"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function subscribe(update: () => void) {
  window.addEventListener("online",update);
  window.addEventListener("offline",update);
  return () => {
    window.removeEventListener("online",update);
    window.removeEventListener("offline",update);
  };
}

export function ConnectionNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return <div className="staff-offline" role="alert">
    <WifiOff aria-hidden size={20}/> You appear to be offline. Keep this tab open and check your connection before saving.
  </div>;
}
