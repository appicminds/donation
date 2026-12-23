import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_payments_purpose" AS ENUM('honor_memory', 'continue_legacy');
  ALTER TABLE "payments" ADD COLUMN "purpose" "enum_payments_purpose";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payments" DROP COLUMN "purpose";
  DROP TYPE "public"."enum_payments_purpose";`)
}
