BEGIN;
ALTER TABLE "RecruitmentJob" ADD COLUMN "jobCode" TEXT;
CREATE TABLE "RecruitmentJobCounter" (
  "year" INTEGER PRIMARY KEY,
  "lastNumber" INTEGER NOT NULL CHECK ("lastNumber" > 0)
);

-- Prisma's timestamp without time zone holds UTC. Use Tanzania's calendar year.
CREATE FUNCTION recruitment_job_year(stamp timestamp) RETURNS integer
LANGUAGE sql STABLE AS $$
  SELECT extract(year FROM stamp AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Dar_es_Salaam')::integer
$$;
CREATE FUNCTION recruitment_job_code(y integer, n integer) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT 'HIHEATZ/' || lpad(n::text, greatest(3,length(n::text)), '0') || '/' || y::text
$$;

WITH numbered AS (
  SELECT id, recruitment_job_year("createdAt") AS y,
    row_number() OVER (PARTITION BY recruitment_job_year("createdAt") ORDER BY "createdAt",id)::integer AS n
  FROM "RecruitmentJob"
)
UPDATE "RecruitmentJob" j SET "jobCode" = recruitment_job_code(numbered.y,numbered.n)
FROM numbered WHERE numbered.id = j.id;
INSERT INTO "RecruitmentJobCounter"
SELECT recruitment_job_year("createdAt"), count(*)::integer FROM "RecruitmentJob" GROUP BY 1;

ALTER TABLE "RecruitmentJob" ALTER COLUMN "jobCode" SET NOT NULL;
CREATE UNIQUE INDEX "RecruitmentJob_jobCode_key" ON "RecruitmentJob" ("jobCode");

CREATE FUNCTION assign_recruitment_job_code() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  y integer;
  n integer;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW."jobCode" IS DISTINCT FROM OLD."jobCode" THEN
      RAISE EXCEPTION 'Job codes cannot be changed';
    END IF;
    RETURN NEW;
  END IF;
  y := recruitment_job_year(NEW."createdAt");
  INSERT INTO "RecruitmentJobCounter" ("year","lastNumber") VALUES (y,1)
  ON CONFLICT ("year") DO UPDATE SET "lastNumber" = "RecruitmentJobCounter"."lastNumber" + 1
  RETURNING "lastNumber" INTO n;
  NEW."jobCode" := recruitment_job_code(y,n);
  RETURN NEW;
END;
$$;
CREATE TRIGGER recruitment_job_code_trigger BEFORE INSERT OR UPDATE OF "jobCode"
ON "RecruitmentJob" FOR EACH ROW EXECUTE FUNCTION assign_recruitment_job_code();
COMMIT;
