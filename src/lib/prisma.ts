//src/lib/prisma.ts

import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "❌ DATABASE_URL manquante dans les variables d'environnement - " +
      "Configuration requise pour le SIGB BCC"
  );
}

if (!process.env.DATABASE_URL.startsWith("postgresql://")) {
  throw new Error(
    "❌ Format DATABASE_URL invalide - " + "Doit commencer par 'postgresql://'"
  );
}

const prismaClientSingleton = () => {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn", "info"]
        : ["error", "warn"],
    transactionOptions: {
      maxWait: 5000,
      timeout: 10000,
    },
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    errorFormat: process.env.NODE_ENV === "development" ? "pretty" : "minimal",
  });
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

export const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = prisma;
}

export default prisma;
