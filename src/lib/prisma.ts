import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  prisma: any;
};

function createPrismaClient(): PrismaClient {
  const url = process.env.DATABASE_URL;

  // Prisma v7 requires explicit constructor options
  // Use accelerateUrl for Prisma Accelerate/Prisma Postgres URLs (prisma+postgres://)
  // Use adapter for direct Postgres connections
  if (url?.startsWith("prisma+postgres://") || url?.startsWith("prisma://")) {
    return new PrismaClient({ accelerateUrl: url }) as PrismaClient;
  }

  // For direct Supabase/Postgres connections, use the pg adapter
  // @ts-expect-error - Prisma v7 strict typing for constructor options
  return new PrismaClient({ datasourceUrl: url }) as PrismaClient;
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
