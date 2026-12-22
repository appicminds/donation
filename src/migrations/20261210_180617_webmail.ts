import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_mail_threads_folder" AS ENUM('inbox', 'sent', 'drafts', 'archive', 'spam', 'trash');
  CREATE TYPE "public"."enum_mail_messages_direction" AS ENUM('in', 'out');
  CREATE TYPE "public"."enum_mail_messages_status" AS ENUM('received', 'draft', 'queued', 'sent', 'delivered', 'delayed', 'bounced', 'complained', 'failed');
  ALTER TYPE "public"."enum_users_roles" ADD VALUE 'mail';
  CREATE TABLE "mail_threads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"owner_id" integer NOT NULL,
  	"subject" varchar,
  	"normalized_subject" varchar,
  	"participants" jsonb,
  	"snippet" varchar,
  	"last_message_at" timestamp(3) with time zone,
  	"message_count" numeric DEFAULT 0,
  	"unread_count" numeric DEFAULT 0,
  	"folder" "enum_mail_threads_folder" DEFAULT 'inbox' NOT NULL,
  	"starred" boolean DEFAULT false,
  	"has_sent" boolean DEFAULT false,
  	"has_attachments" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "mail_messages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"owner_id" integer NOT NULL,
  	"thread_id" integer NOT NULL,
  	"direction" "enum_mail_messages_direction" NOT NULL,
  	"read" boolean DEFAULT false,
  	"from_name" varchar,
  	"from_email" varchar,
  	"to" jsonb,
  	"cc" jsonb,
  	"bcc" jsonb,
  	"reply_to" varchar,
  	"subject" varchar,
  	"snippet" varchar,
  	"text" varchar,
  	"html" varchar,
  	"message_id_header" varchar,
  	"in_reply_to" varchar,
  	"references" varchar,
  	"resend_email_id" varchar,
  	"status" "enum_mail_messages_status" DEFAULT 'received' NOT NULL,
  	"status_detail" varchar,
  	"opened_at" timestamp(3) with time zone,
  	"sent_at" timestamp(3) with time zone,
  	"spam_verdict" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "mail_attachments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"owner_id" integer NOT NULL,
  	"message_id" integer,
  	"filename" varchar NOT NULL,
  	"content_type" varchar,
  	"size" numeric,
  	"storage_key" varchar NOT NULL,
  	"content_id" varchar,
  	"inline" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "mail_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"webhook_id" varchar NOT NULL,
  	"type" varchar NOT NULL,
  	"resend_email_id" varchar,
  	"outcome" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users" ADD COLUMN "mailbox_local_part" varchar;
  ALTER TABLE "users" ADD COLUMN "mailbox_display_name" varchar;
  ALTER TABLE "users" ADD COLUMN "mailbox_signature" varchar;
  ALTER TABLE "users" ADD COLUMN "mailbox_catch_all" boolean;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mail_threads_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mail_messages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mail_attachments_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mail_events_id" integer;
  ALTER TABLE "mail_threads" ADD CONSTRAINT "mail_threads_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mail_messages" ADD CONSTRAINT "mail_messages_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mail_messages" ADD CONSTRAINT "mail_messages_thread_id_mail_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."mail_threads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mail_attachments" ADD CONSTRAINT "mail_attachments_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mail_attachments" ADD CONSTRAINT "mail_attachments_message_id_mail_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."mail_messages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "mail_threads_owner_idx" ON "mail_threads" USING btree ("owner_id");
  CREATE INDEX "mail_threads_normalized_subject_idx" ON "mail_threads" USING btree ("normalized_subject");
  CREATE INDEX "mail_threads_last_message_at_idx" ON "mail_threads" USING btree ("last_message_at");
  CREATE INDEX "mail_threads_folder_idx" ON "mail_threads" USING btree ("folder");
  CREATE INDEX "mail_threads_starred_idx" ON "mail_threads" USING btree ("starred");
  CREATE INDEX "mail_threads_has_sent_idx" ON "mail_threads" USING btree ("has_sent");
  CREATE INDEX "mail_threads_updated_at_idx" ON "mail_threads" USING btree ("updated_at");
  CREATE INDEX "mail_threads_created_at_idx" ON "mail_threads" USING btree ("created_at");
  CREATE INDEX "mail_messages_owner_idx" ON "mail_messages" USING btree ("owner_id");
  CREATE INDEX "mail_messages_thread_idx" ON "mail_messages" USING btree ("thread_id");
  CREATE INDEX "mail_messages_from_email_idx" ON "mail_messages" USING btree ("from_email");
  CREATE INDEX "mail_messages_message_id_header_idx" ON "mail_messages" USING btree ("message_id_header");
  CREATE INDEX "mail_messages_resend_email_id_idx" ON "mail_messages" USING btree ("resend_email_id");
  CREATE INDEX "mail_messages_sent_at_idx" ON "mail_messages" USING btree ("sent_at");
  CREATE INDEX "mail_messages_updated_at_idx" ON "mail_messages" USING btree ("updated_at");
  CREATE INDEX "mail_messages_created_at_idx" ON "mail_messages" USING btree ("created_at");
  CREATE INDEX "mail_attachments_owner_idx" ON "mail_attachments" USING btree ("owner_id");
  CREATE INDEX "mail_attachments_message_idx" ON "mail_attachments" USING btree ("message_id");
  CREATE UNIQUE INDEX "mail_attachments_storage_key_idx" ON "mail_attachments" USING btree ("storage_key");
  CREATE INDEX "mail_attachments_updated_at_idx" ON "mail_attachments" USING btree ("updated_at");
  CREATE INDEX "mail_attachments_created_at_idx" ON "mail_attachments" USING btree ("created_at");
  CREATE UNIQUE INDEX "mail_events_webhook_id_idx" ON "mail_events" USING btree ("webhook_id");
  CREATE INDEX "mail_events_resend_email_id_idx" ON "mail_events" USING btree ("resend_email_id");
  CREATE INDEX "mail_events_updated_at_idx" ON "mail_events" USING btree ("updated_at");
  CREATE INDEX "mail_events_created_at_idx" ON "mail_events" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mail_threads_fk" FOREIGN KEY ("mail_threads_id") REFERENCES "public"."mail_threads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mail_messages_fk" FOREIGN KEY ("mail_messages_id") REFERENCES "public"."mail_messages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mail_attachments_fk" FOREIGN KEY ("mail_attachments_id") REFERENCES "public"."mail_attachments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mail_events_fk" FOREIGN KEY ("mail_events_id") REFERENCES "public"."mail_events"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "users_mailbox_mailbox_local_part_idx" ON "users" USING btree ("mailbox_local_part");
  CREATE INDEX "payload_locked_documents_rels_mail_threads_id_idx" ON "payload_locked_documents_rels" USING btree ("mail_threads_id");
  CREATE INDEX "payload_locked_documents_rels_mail_messages_id_idx" ON "payload_locked_documents_rels" USING btree ("mail_messages_id");
  CREATE INDEX "payload_locked_documents_rels_mail_attachments_id_idx" ON "payload_locked_documents_rels" USING btree ("mail_attachments_id");
  CREATE INDEX "payload_locked_documents_rels_mail_events_id_idx" ON "payload_locked_documents_rels" USING btree ("mail_events_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "mail_threads" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "mail_messages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "mail_attachments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "mail_events" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "mail_threads" CASCADE;
  DROP TABLE "mail_messages" CASCADE;
  DROP TABLE "mail_attachments" CASCADE;
  DROP TABLE "mail_events" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_mail_threads_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_mail_messages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_mail_attachments_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_mail_events_fk";
  
  DELETE FROM "users_roles" WHERE "value" = 'mail';
  ALTER TABLE "users_roles" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_users_roles";
  CREATE TYPE "public"."enum_users_roles" AS ENUM('super_admin', 'publisher', 'editor', 'legal_approver', 'moderator', 'finance', 'support');
  ALTER TABLE "users_roles" ALTER COLUMN "value" SET DATA TYPE "public"."enum_users_roles" USING "value"::"public"."enum_users_roles";
  DROP INDEX "users_mailbox_mailbox_local_part_idx";
  DROP INDEX "payload_locked_documents_rels_mail_threads_id_idx";
  DROP INDEX "payload_locked_documents_rels_mail_messages_id_idx";
  DROP INDEX "payload_locked_documents_rels_mail_attachments_id_idx";
  DROP INDEX "payload_locked_documents_rels_mail_events_id_idx";
  ALTER TABLE "users" DROP COLUMN "mailbox_local_part";
  ALTER TABLE "users" DROP COLUMN "mailbox_display_name";
  ALTER TABLE "users" DROP COLUMN "mailbox_signature";
  ALTER TABLE "users" DROP COLUMN "mailbox_catch_all";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mail_threads_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mail_messages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mail_attachments_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mail_events_id";
  DROP TYPE "public"."enum_mail_threads_folder";
  DROP TYPE "public"."enum_mail_messages_direction";
  DROP TYPE "public"."enum_mail_messages_status";`)
}
