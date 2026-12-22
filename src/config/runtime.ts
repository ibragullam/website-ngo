type Settings = Record<string, string | undefined>;
const local = (host: string) => ["localhost","127.0.0.1","[::1]"].includes(host);
export function hosted(env: Settings) {
  return env.APP_ENV === "production" || env.APP_ENV === "staging";
}

export function validateRuntime(env: Settings) {
  const errors = new Set<string>();
  const invalid = (key: string) => errors.add(key);
  const remote = hosted(env);
  if (!remote && !["development","test"].includes(env.APP_ENV ?? "")) invalid("APP_ENV");
  const origin = env.SITE_URL ?? "";
  const site = URL.parse(origin);
  if (!site || site.origin !== origin || (remote
    ? site.protocol !== "https:" || local(site.hostname)
    : !local(site.hostname) || !["http:", "https:"].includes(site.protocol))) invalid("SITE_URL");
  if (!env.AUTH_URL || env.AUTH_URL !== origin) invalid("AUTH_URL");

  const db = URL.parse(env.DATABASE_URL ?? "");
  if (!db || !["postgres:","postgresql:"].includes(db.protocol) || !db.hostname || db.pathname.length < 2)
    invalid("DATABASE_URL");
  if (remote && db && (!db.username || !db.password || db.password.includes("change_me") ||
      db.searchParams.getAll("sslmode").join(",") !== "verify-full" ||
      [...db.searchParams.keys()].some(key => key !== "sslmode" && key !== "schema")))
    invalid("DATABASE_URL");

  const secret = env.AUTH_SECRET?.trim() ?? "";
  if (secret.length < 32 || (remote && new Set(secret).size < 12)) invalid("AUTH_SECRET");
  if (remote) {
    if (env.NODE_ENV !== "production") invalid("NODE_ENV");
    if (env.NGO_DEMO !== "false") invalid("NGO_DEMO");
    if (!env.RECRUITMENT_ORGANIZATION_SLUG?.trim()) invalid("RECRUITMENT_ORGANIZATION_SLUG");
    for (const key of ["ADMIN_SECRET","SEED_ADMIN_PASSWORD","NODE_TLS_REJECT_UNAUTHORIZED",
      "AUTH_SECRET_1","AUTH_SECRET_2","AUTH_SECRET_3","PGSSLMODE"])
      if (env[key]) invalid(key);
    const seen = new Set([secret]);
    for (const key of ["JOB_ALERT_SECRET","SCREENING_RECOVERY_SECRET"]) {
      const value = env[key]?.trim();
      if (!value) continue;
      if (value.length < 32 || new Set(value).size < 12 || seen.has(value)) invalid(key);
      seen.add(value);
    }
    if (!["true","false"].includes(env.EMAIL_NOTIFICATIONS_ENABLED ?? "")) invalid("EMAIL_NOTIFICATIONS_ENABLED");
    if (env.EMAIL_NOTIFICATIONS_ENABLED === "true") {
      for (const key of ["SMTP_HOST","SMTP_USER","SMTP_PASS","SITE_NAME"])
        if (!env[key]?.trim()) invalid(key);
      if (!["465","587"].includes(env.SMTP_PORT ?? "")) invalid("SMTP_PORT");
      for (const key of ["FROM_EMAIL","HR_EMAIL"])
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(env[key] ?? "")) invalid(key);
    }
    if(env.APP_ENV==="staging" && (env.EMAIL_NOTIFICATIONS_ENABLED==="true" || env.AI_SCREENING_ENABLED==="true")) invalid("STAGING_INTEGRATIONS");
    if(env.AI_SCREENING_ENABLED==="true" && !/^(?:[1-9][0-9]{0,2}|1000)$/.test(env.AI_REQUEST_LIMIT??"")) invalid("AI_REQUEST_LIMIT");
    if (env.ANTHROPIC_BASE_URL) invalid("ANTHROPIC_BASE_URL");
    if (env.ANTHROPIC_API_KEY && (env.AI_SCREENING_ENABLED !== "true" || !env.ANTHROPIC_MODEL?.trim()))
      invalid("AI_SCREENING_ENABLED/ANTHROPIC_MODEL");
    if (env.AI_SCREENING_ENABLED === "true" && !env.ANTHROPIC_API_KEY?.trim()) invalid("ANTHROPIC_API_KEY");
  }
  if (errors.size) throw new Error("Invalid runtime settings (values withheld): " + [...errors].join(", "));
}

export function requestAllowed(env: Settings, headers: Headers) {
  const site = URL.parse(env.SITE_URL ?? "");
  if (!site) return false;
  if (!hosted(env)) return local((headers.get("host") ?? "").replace(/:\d+$/, ""));
  return headers.get("host") === site.host &&
    headers.get("x-forwarded-proto") === "https" &&
    (headers.get("x-forwarded-host") ?? site.host) === site.host;
}

// The public origin can differ from the Next.js listener behind a proxy.
export function matchesSiteOrigin(headers: Headers, env: Settings) {
  const origin = headers.get("origin");
  return !!origin && origin === env.SITE_URL;
}
