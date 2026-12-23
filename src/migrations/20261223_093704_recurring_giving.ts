import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_payments_frequency" ADD VALUE 'monthly';
  ALTER TYPE "public"."enum_payments_frequency" ADD VALUE 'quarterly';
  ALTER TYPE "public"."enum_payments_frequency" ADD VALUE 'yearly';
  ALTER TABLE "payments" ADD COLUMN "stripe_subscription_id" varchar;
  CREATE INDEX "payments_stripe_subscription_id_idx" ON "payments" USING btree ("stripe_subscription_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payments" ALTER COLUMN "frequency" SET DATA TYPE text;
  ALTER TABLE "payments" ALTER COLUMN "frequency" SET DEFAULT 'one_time'::text;
  DROP TYPE "public"."enum_payments_frequency";
  CREATE TYPE "public"."enum_payments_frequency" AS ENUM('one_time');
  ALTER TABLE "payments" ALTER COLUMN "frequency" SET DEFAULT 'one_time'::"public"."enum_payments_frequency";
  ALTER TABLE "payments" ALTER COLUMN "frequency" SET DATA TYPE "public"."enum_payments_frequency" USING "frequency"::"public"."enum_payments_frequency";
  DROP INDEX "payments_stripe_subscription_id_idx";
  ALTER TABLE "payments" DROP COLUMN "stripe_subscription_id";`)
}
