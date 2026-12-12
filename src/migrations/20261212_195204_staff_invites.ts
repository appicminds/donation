import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ADD COLUMN "personal_email" varchar;
  CREATE INDEX "users_personal_email_idx" ON "users" USING btree ("personal_email");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "users_personal_email_idx";
  ALTER TABLE "users" DROP COLUMN "personal_email";`)
}
