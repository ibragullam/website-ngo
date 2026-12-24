// A callback selects a destination only. Each page still checks its permissions.
const destination = /^\/admin(?:\/(?:dashboard|traffic|health|contact-messages|website(?:\/contact-settings)?|content(?:\/(?:impact-statistics|training-modules|partners(?:\/settings)?))?|procurement(?:\/(?:reports|register|overview|opportunities|categories|prequalification|suppliers|applications|evaluations|awards|communications))?|users|settings(?:\/branding)?|engagement|seo|(?:cms|recruitment)(?:\/[a-z0-9_-]+)*))?$/;

export function safeStaffCallback(value: unknown): string {
  if (typeof value !== "string" || value.length > 1024 || /[\x00-\x20\\#]/.test(value)) return "/admin";
  return destination.test(value.split("?")[0]) ? value : "/admin";
}

// Keep navigation state without copying free-text searches into login URLs.
export function staffReturnPath(pathname: string, query: URLSearchParams) {
  const filters = new URLSearchParams();
  for (const key of ["days","status","page","view","locale","tab","id"]) {
    const value = query.get(key);
    if (value && /^[a-z0-9_-]{1,64}$/i.test(value)) filters.set(key,value);
  }
  return safeStaffCallback(pathname + (filters.size ? "?" + filters : ""));
}
