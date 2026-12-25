import { env } from "cloudflare:workers";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

function getConnectionString(): string {
  const connectionString =
    env.HYPERDRIVE?.connectionString || process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "Database connection string is not configured (missing HYPERDRIVE binding and DATABASE_URL)."
    );
  }

  return connectionString;
}

export function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: getConnectionString(),
    // Scope each pg connection strictly to the current Worker request;
    // Hyperdrive manages the persistent origin connection pool.
    max: 1,
    maxUses: 1,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    if (prop === "then" || typeof prop === "symbol") {
      return undefined;
    }
    const client = createPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
