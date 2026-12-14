// Picks the Prisma datasource provider from DATABASE_URL so the same code
// runs on local SQLite (zero setup) and hosted Postgres (Neon / Vercel
// Postgres) in production. Run automatically by build/postinstall/db:push.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = join(root, "prisma", "schema.prisma");
const postgresSchemaPath = join(root, "prisma", "schema.postgres.prisma");

// Load .env manually (this runs before Next/Prisma load it).
if (!process.env.DATABASE_URL && existsSync(join(root, ".env"))) {
  for (const line of readFileSync(join(root, ".env"), "utf8").split("\n")) {
    const match = line.match(/^\s*DATABASE_URL\s*=\s*"?([^"\n]+)"?\s*$/);
    if (match) process.env.DATABASE_URL = match[1];
  }
}

const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";
const isPostgres = /^postgres(ql)?:\/\//.test(databaseUrl);
const currentSchema = readFileSync(schemaPath, "utf8");
const currentIsPostgres = /provider\s*=\s*"postgresql"/.test(currentSchema);

if (isPostgres && !currentIsPostgres) {
  copyFileSync(postgresSchemaPath, schemaPath);
  console.log("[prepare-db] DATABASE_URL is Postgres -> using schema.postgres.prisma");
} else if (!isPostgres && currentIsPostgres) {
  const sqliteSchema = readFileSync(postgresSchemaPath, "utf8").replace(
    'provider = "postgresql"',
    'provider = "sqlite"',
  );
  const { writeFileSync } = await import("node:fs");
  writeFileSync(schemaPath, sqliteSchema);
  console.log("[prepare-db] DATABASE_URL is SQLite -> using sqlite schema");
} else {
  console.log(`[prepare-db] provider already correct (${isPostgres ? "postgresql" : "sqlite"})`);
}
