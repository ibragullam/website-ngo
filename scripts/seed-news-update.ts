import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing");

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    const slug = process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";
    const organization = await prisma.organization.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!organization) throw new Error("Organization not found");

    const author = await prisma.user.findFirst({
      where: {
        isActive: true,
        deletedAt: null,
        roleAssignments: {
          some: {
            role: {
              organizationId: organization.id,
              name: "Super Admin",
              isSystem: true,
            },
          },
        },
      },
      select: { id: true },
    });
    if (!author) throw new Error("Super Admin not found");

    const story = await prisma.cmsPost.upsert({
      where: {
        organizationId_locale_slug: {
          organizationId: organization.id,
          locale: "en",
          slug: "tackling-malnutrition-champs-data-to-action",
        },
      },
      update: {
        title: "Tackling Malnutrition: CHAMPS data to action leveraging locally available foods, training",
        excerpt:
          "Along the dirt roads deep inside Bar Agulu Village in Siaya County, freshly plowed farms are ready for planting season during the March to June rainy season.",
        content:
          "Along the dirt roads deep inside Bar Agulu Village in Siaya County, freshly plowed farms are ready for planting season during the March to June rainy season. Several mango trees can be seen in almost every grass-thatched or semi-permanent house within the homesteads.\n\nAt one homestead, six caretakers and seven children have their morning porridge, using locally available foods and practical community training.",
        status: "PUBLISHED",
        publishedAt: new Date(),
        seoTitle: "Tackling Malnutrition through CHAMPS",
        seoDescription:
          "Community-led nutrition work using locally available foods and practical training.",
      },
      create: {
        organizationId: organization.id,
        authorId: author.id,
        title: "Tackling Malnutrition: CHAMPS data to action leveraging locally available foods, training",
        slug: "tackling-malnutrition-champs-data-to-action",
        locale: "en",
        excerpt:
          "Along the dirt roads deep inside Bar Agulu Village in Siaya County, freshly plowed farms are ready for planting season during the March to June rainy season.",
        content:
          "Along the dirt roads deep inside Bar Agulu Village in Siaya County, freshly plowed farms are ready for planting season during the March to June rainy season. Several mango trees can be seen in almost every grass-thatched or semi-permanent house within the homesteads.\n\nAt one homestead, six caretakers and seven children have their morning porridge, using locally available foods and practical community training.",
        status: "PUBLISHED",
        publishedAt: new Date(),
        seoTitle: "Tackling Malnutrition through CHAMPS",
        seoDescription:
          "Community-led nutrition work using locally available foods and practical training.",
      },
      select: { id: true, slug: true, title: true },
    });

    await prisma.$transaction(async (transaction) => {
      await transaction.cmsSetting.upsert({
        where: {
          organizationId_key: {
            organizationId: organization.id,
            key: "newsSectionEnabled",
          },
        },
        update: { value: "true" },
        create: {
          organizationId: organization.id,
          key: "newsSectionEnabled",
          value: "true",
        },
      });
      await transaction.cmsSetting.upsert({
        where: {
          organizationId_key: {
            organizationId: organization.id,
            key: "newsSectionTitle",
          },
        },
        update: { value: "News & Updates" },
        create: {
          organizationId: organization.id,
          key: "newsSectionTitle",
          value: "News & Updates",
        },
      });
      await transaction.cmsSetting.upsert({
        where: {
          organizationId_key: {
            organizationId: organization.id,
            key: "newsSectionCount",
          },
        },
        update: { value: "7" },
        create: {
          organizationId: organization.id,
          key: "newsSectionCount",
          value: "7",
        },
      });
    });

    console.log(JSON.stringify(story));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
