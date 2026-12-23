import { type MigrateDownArgs, type MigrateUpArgs, sql } from "@payloadcms/db-postgres";

/** Not a Payload collection: see src/lib/buildAssets.ts. Holds nothing but public site files. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "build_assets" (
      "path" text PRIMARY KEY,
      "content" bytea NOT NULL,
      "retired_at" timestamptz
    );`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "build_assets";`);
}
