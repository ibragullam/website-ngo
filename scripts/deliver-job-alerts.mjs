// Run with node --env-file=.env scripts/deliver-job-alerts.mjs or injected secrets.
const url = new URL("/api/admin/job-alerts", process.env.SITE_URL);
if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost","127.0.0.1"].includes(url.hostname))) {
  throw new Error("Use HTTPS or a loopback origin for job alerts.");
}
const secret = process.env.JOB_ALERT_SECRET?.trim();
if (!secret || secret.length < 32) throw new Error("Configure JOB_ALERT_SECRET first.");
const response = await fetch(url, {
  method: "POST", redirect: "error", headers: { Authorization: "Bearer " + secret },
});
if (!response.ok) throw new Error("Vacancy digest worker returned HTTP " + response.status);
const { sent, failed, checked } = await response.json();
console.log({ sent, failed, checked });
