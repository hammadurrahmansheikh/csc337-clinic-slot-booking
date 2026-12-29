import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// "require" already verifies the certificate in pg 8. Naming it keeps that behaviour in later versions.
const connectionString = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5_000,
    }),
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
