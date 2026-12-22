CREATE TABLE "WebsiteTraffic" (
  "organizationId" UUID NOT NULL REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "day" DATE NOT NULL,
  "path" VARCHAR(240) NOT NULL,
  "device" VARCHAR(12) NOT NULL,
  "visitor" CHAR(64) NOT NULL,
  "views" INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY ("organizationId", "day", "path", "device", "visitor")
);
