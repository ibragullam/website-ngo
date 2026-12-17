import type { RecruitmentAiRecommendation } from "@/generated/prisma/client";

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export function AIScorePanel({
  score,
  summary,
  strengths,
  gaps,
  recommendation,
  screenedAt,
}: {
  score: number | null;
  summary: string | null;
  strengths: unknown;
  gaps: unknown;
  recommendation: RecruitmentAiRecommendation | null;
  screenedAt: Date | null;
}) {
  if (score === null) {
    return (
      <section aria-labelledby="ai-screening-title" className="recruitment-panel">
        <p className="recruitment-eyebrow">AUTOMATED SCREENING</p>
        <h2 id="ai-screening-title">AI screening</h2>
        <p className="recruitment-subtle">
          {summary ?? "Screening has not completed. Review the application manually if needed."}
        </p>
      </section>
    );
  }

  const scoreColor = score >= 80 ? "#047857" : score >= 60 ? "#b45309" : "#b91c1c";
  const strengthList = stringList(strengths);
  const gapList = stringList(gaps);

  return (
    <section aria-labelledby="ai-screening-title" className="recruitment-panel">
      <div className="recruitment-panel-heading">
        <div>
          <p className="recruitment-eyebrow">AUTOMATED SCREENING</p>
          <h2 id="ai-screening-title">AI screening</h2>
        </div>
        {recommendation ? (
          <span className="recruitment-ai-recommendation">{recommendation}</span>
        ) : null}
      </div>
      <div className="recruitment-ai-score" style={{ color: scoreColor }}>
        <strong>{score}</strong><span>/100</span>
      </div>
      {summary ? <p className="recruitment-ai-summary">{summary}</p> : null}
      <div className="recruitment-ai-lists">
        <div>
          <h3>Strengths</h3>
          {strengthList.length ? (
            <ul>{strengthList.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          ) : <p className="recruitment-subtle">No strengths listed.</p>}
        </div>
        <div>
          <h3>Potential gaps</h3>
          {gapList.length ? (
            <ul>{gapList.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          ) : <p className="recruitment-subtle">No gaps listed.</p>}
        </div>
      </div>
      {screenedAt ? (
        <small className="recruitment-file-meta">
          Screened {new Intl.DateTimeFormat("en-TZ", { dateStyle: "medium", timeStyle: "short" }).format(screenedAt)}
        </small>
      ) : null}
    </section>
  );
}
