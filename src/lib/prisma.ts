import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL must be set before accessing the database.");
  }

  const adapter = new PrismaPg({ connectionString, max:10, connectionTimeoutMillis:5000, idleTimeoutMillis:30000 });
  return new PrismaClient({ adapter });
}

// A dev server may retain a pre-migration client across hot reloads.
export const prisma = globalForPrisma.prisma?.candidateJobItem
  ? globalForPrisma.prisma
  : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
