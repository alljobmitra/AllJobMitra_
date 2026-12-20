import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  if (!process.env.DATABASE_URL) return null;
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

const client = globalForPrisma.prisma ?? createPrismaClient();

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    if (!client) throw new Error("DATABASE_URL is not configured");
    const value = Reflect.get(client, property);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

if (process.env.NODE_ENV !== "production" && client) globalForPrisma.prisma = client;
