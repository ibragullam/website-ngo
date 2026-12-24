import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import rows from "../prisma/supply.json";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
const connectionString = process.env.DATABASE_URL!;
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
async function run() {
  if (
    process.env.APP_ENV !== "development" ||
    !["127.0.0.1", "localhost"].includes(new URL(connectionString).hostname)
  )
    throw Error("Local only");
  const { id: org } = await db.organization.findUniqueOrThrow({
    where: { slug: process.env.RECRUITMENT_ORGANIZATION_SLUG || "chigaitan" },
  });
  await db.supplyCategory.createMany({
    data: rows.map((r) => ({
      ...r,
      org,
      name: r.source,
      display: r.source,
      year: 2027,
    })),
    skipDuplicates: true,
  });
  console.log("Register", await db.supplyCategory.count({ where: { org } }));
  if (!process.argv.includes("--demo")) return;
  const notices = [];
  for (const [i, type] of [
    "Tender",
    "Tender",
    "Tender",
    "Tender",
    "Tender",
    "Consultancy",
    "Consultancy",
    "Consultancy",
    "RFQ",
    "RFP",
    "Procurement Award Notice",
  ].entries()) {
    const ref = "DEMO-ADMIN-" + String(i + 1).padStart(3, "0");
    const existing = await db.cmsSetting.findFirst({
      where: {
        organizationId: org,
        key: { startsWith: "proc-item:" },
        value: { path: ["draft", "ref"], equals: ref },
      },
    });
    if (existing) {
      notices.push(
        (existing.value as { draft: { id: string; title: string } }).draft,
      );
      continue;
    }
    const id = randomUUID(),
      key = "proc-item:" + id,
      time = (days: number) =>
        new Date(Date.now() + days * 86400000).toISOString();
    const draft = {
      id,
      ref,
      title:
        "DEMO · " +
        [
          "Office supplies",
          "Field transport",
          "ICT equipment",
          "Office furniture",
          "Agricultural tools",
          "Impact evaluation",
          "Project audit",
          "Training design",
          "Stationery quotation",
          "Annual planning",
          "Supplies award",
        ][i],
      category: type,
      codes: [rows[i].code],
      year: "2027",
      slug: ref.toLowerCase(),
      locale: "en",
      summary: "Fictional example for internal training",
      content: "Demonstration only. No submissions accepted.",
      publish: time(-12),
      open: time(-10),
      close: time(i === 10 ? -2 : i + 2),
      location: "Arusha",
      featured: false,
      method: "Information only",
      destination: "",
      instructions: "Training only",
      clarification: "",
      sections: [],
      docs: [],
      decision: i === 10 ? "Awarded" : "",
      seoTitle: "",
      seoDescription: "",
      updates: [],
      demo: true,
    };
    await db.cmsSetting.create({
      data: {
        organizationId: org,
        key,
        value: {
          draft,
          live: i === 3 || i === 7 ? null : draft,
          editor: "DEMO",
          version: 1,
          stage: i === 3 ? "Pending review" : i === 7 ? "Draft" : "Published",
        },
      },
    });
    notices.push(draft);
  }
  for (const i of [1, 2]) {
    const email = "example" + i + "@supplier.invalid";
    const supplier = await db.supplier.upsert({
      where: { org_email: { org, email } },
      update: {},
      create: {
        org,
        name: "DEMO Supplier " + i,
        kind: "Company",
        email,
        verified: true,
        passwordHash: await bcrypt.hash(randomUUID(), 12),
        profile: { contact: "DEMO", privacy: true },
      },
    });
    const category = await db.supplyCategory.findUniqueOrThrow({
      where: { org_code: { org, code: rows[i - 1].code } },
    });
    const notice = notices[i - 1];
    const award = await db.supplyCase.upsert({
      where: {
        supplierId_categoryId_notice: {
          supplierId: supplier.id,
          categoryId: category.id,
          notice: notice.id,
        },
      },
      update: {},
      create: {
        supplierId: supplier.id,
        categoryId: category.id,
        notice: notice.id,
        title: notice.title,
        workflow: "Tender",
        stage: "Selected",
        events: {
          create: [
            {
              actor: "DEMO reviewer",
              stage: "Evaluated",
              reason: "Fictional review",
              evaluation: { technical: 88, financial: 75, total: 82.8 },
            },
            {
              actor: "DEMO approver",
              stage: "Selected",
              reason: "Example selection",
            },
          ],
        },
      },
    });
    await db.supplyContract.upsert({
      where: { caseId: award.id },
      update: {},
      create: {
        org,
        caseId: award.id,
        creator: "DEMO officer",
        reference: "DEMO-CONTRACT-00" + i,
        stage: i === 1 ? "Approved" : "Pending",
        approver: i === 1 ? "DEMO approver" : null,
        amount: 250000 * i,
        currency: "TZS",
        starts: new Date(Date.now() - 90 * 86400000),
        ends: new Date(Date.now() + 20 * 86400000 * i),
        officer: "DEMO officer",
      },
    });
    if (
      await db.supplyCase.count({
        where: { supplierId: supplier.id, notice: "demo-005" },
      })
    )
      continue;
    await db.supplyCase.create({
      data: {
        supplierId: supplier.id,
        categoryId: category.id,
        notice: "demo-005",
        title: "DEMO annual prequalification",
        workflow: "Prequalification",
        stage: i === 1 ? "Prequalified" : "Received",
        until: new Date(Date.now() + 8640000000),
        events: {
          create: [
            { actor: "DEMO", stage: "Received", reason: "Example receipt" },
            ...(i === 1
              ? [
                  {
                    actor: "DEMO",
                    stage: "Evaluated",
                    reason: "Sample",
                    evaluation: { technical: 90 },
                  },
                  {
                    actor: "DEMO",
                    stage: "Prequalified",
                    reason: "Sample decision",
                  },
                ]
              : []),
          ],
        },
        messages: {
          create: {
            supplierId: supplier.id,
            event: "demo:" + supplier.id,
            subject: "DEMO application received",
            body: "Example only. This does not guarantee a contract.",
            kind: "Receipt",
          },
        },
      },
    });
  }
}
run().finally(() => db.$disconnect());
