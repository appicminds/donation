import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" RENAME COLUMN "gbp_enabled" TO "multi_currency_enabled";
  ALTER TABLE "payments" ALTER COLUMN "currency" SET DATA TYPE varchar;
  CREATE INDEX "payments_currency_idx" ON "payments" USING btree ("currency");
  DROP TYPE "public"."enum_payments_currency";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   -- Only safe while every stored payment is in USD or GBP.
  CREATE TYPE "public"."enum_payments_currency" AS ENUM('USD', 'GBP');
  DROP INDEX "payments_currency_idx";
  ALTER TABLE "payments" ALTER COLUMN "currency" SET DATA TYPE "public"."enum_payments_currency" USING "currency"::"public"."enum_payments_currency";
  ALTER TABLE "site_settings" RENAME COLUMN "multi_currency_enabled" TO "gbp_enabled";`)
}
