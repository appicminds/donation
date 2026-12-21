import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_initiatives_stage" AS ENUM('upcoming', 'ongoing', 'completed');
  CREATE TYPE "public"."enum_initiatives_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__initiatives_v_version_stage" AS ENUM('upcoming', 'ongoing', 'completed');
  CREATE TYPE "public"."enum__initiatives_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_stage" AS ENUM('upcoming', 'ongoing', 'completed');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_version_stage" AS ENUM('upcoming', 'ongoing', 'completed');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_project_updates_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__project_updates_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_impact_reports_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__impact_reports_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "initiatives_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "initiatives" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"subtitle" varchar,
  	"slug" varchar,
  	"stage" "enum_initiatives_stage" DEFAULT 'ongoing',
  	"country" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"summary" varchar,
  	"description" varchar,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_initiatives_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_initiatives_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_initiatives_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_subtitle" varchar,
  	"version_slug" varchar,
  	"version_stage" "enum__initiatives_v_version_stage" DEFAULT 'ongoing',
  	"version_country" varchar,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_summary" varchar,
  	"version_description" varchar,
  	"version_photo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__initiatives_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "projects_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"initiative_id" integer,
  	"slug" varchar,
  	"stage" "enum_projects_stage" DEFAULT 'ongoing',
  	"location" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"summary" varchar,
  	"description" varchar,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_projects_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_initiative_id" integer,
  	"version_slug" varchar,
  	"version_stage" "enum__projects_v_version_stage" DEFAULT 'ongoing',
  	"version_location" varchar,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_summary" varchar,
  	"version_description" varchar,
  	"version_photo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "project_updates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"date" timestamp(3) with time zone,
  	"initiative_id" integer,
  	"project_id" integer,
  	"body" varchar,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_project_updates_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_project_updates_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_initiative_id" integer,
  	"version_project_id" integer,
  	"version_body" varchar,
  	"version_photo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__project_updates_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "impact_reports_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "impact_reports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"date" timestamp(3) with time zone,
  	"initiative_id" integer,
  	"project_id" integer,
  	"summary" varchar,
  	"document_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_impact_reports_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_impact_reports_v_version_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_impact_reports_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_initiative_id" integer,
  	"version_project_id" integer,
  	"version_summary" varchar,
  	"version_document_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__impact_reports_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"approved_for_public" boolean DEFAULT false,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "homepage_impact_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"note" varchar
  );
  
  CREATE TABLE "_homepage_v_version_impact_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "payments" ADD COLUMN "preferred_initiative" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "initiatives_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "project_updates_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "impact_reports_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "homepage" ADD COLUMN "impact_eyebrow" varchar DEFAULT 'Charitable Impact';
  ALTER TABLE "homepage" ADD COLUMN "impact_title_line1" varchar DEFAULT 'Her Legacy';
  ALTER TABLE "homepage" ADD COLUMN "impact_title_line2" varchar DEFAULT 'in Action';
  ALTER TABLE "homepage" ADD COLUMN "impact_body" varchar DEFAULT 'This is the heart of the Comfort Kwaw Memorial Fund. Every gift becomes real help for deserving individuals and families facing difficult medical circumstances, and every initiative carries her kindness further.';
  ALTER TABLE "homepage" ADD COLUMN "impact_cta_label" varchar DEFAULT 'See all charitable initiatives';
  ALTER TABLE "homepage" ADD COLUMN "impact_activities_title" varchar DEFAULT 'Ongoing charitable activities';
  ALTER TABLE "homepage" ADD COLUMN "impact_activities_body" varchar DEFAULT 'Updated as each initiative develops.';
  ALTER TABLE "homepage" ADD COLUMN "impact_activities_cta" varchar DEFAULT 'View All Activities';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_eyebrow" varchar DEFAULT 'Charitable Impact';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_title_line1" varchar DEFAULT 'Her Legacy';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_title_line2" varchar DEFAULT 'in Action';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_body" varchar DEFAULT 'This is the heart of the Comfort Kwaw Memorial Fund. Every gift becomes real help for deserving individuals and families facing difficult medical circumstances, and every initiative carries her kindness further.';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_cta_label" varchar DEFAULT 'See all charitable initiatives';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_activities_title" varchar DEFAULT 'Ongoing charitable activities';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_activities_body" varchar DEFAULT 'Updated as each initiative develops.';
  ALTER TABLE "_homepage_v" ADD COLUMN "version_impact_activities_cta" varchar DEFAULT 'View All Activities';
  ALTER TABLE "site_settings" ADD COLUMN "impact_section_enabled" boolean DEFAULT false;
  ALTER TABLE "initiatives_gallery" ADD CONSTRAINT "initiatives_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "initiatives_gallery" ADD CONSTRAINT "initiatives_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v_version_gallery" ADD CONSTRAINT "_initiatives_v_version_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v_version_gallery" ADD CONSTRAINT "_initiatives_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_initiatives_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_initiatives_v" ADD CONSTRAINT "_initiatives_v_parent_id_initiatives_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v" ADD CONSTRAINT "_initiatives_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_gallery" ADD CONSTRAINT "_projects_v_version_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_gallery" ADD CONSTRAINT "_projects_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_initiative_id_initiatives_id_fk" FOREIGN KEY ("version_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_project_updates_v" ADD CONSTRAINT "_project_updates_v_parent_id_project_updates_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."project_updates"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_project_updates_v" ADD CONSTRAINT "_project_updates_v_version_initiative_id_initiatives_id_fk" FOREIGN KEY ("version_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_project_updates_v" ADD CONSTRAINT "_project_updates_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_project_updates_v" ADD CONSTRAINT "_project_updates_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "impact_reports_highlights" ADD CONSTRAINT "impact_reports_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."impact_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "impact_reports" ADD CONSTRAINT "impact_reports_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "impact_reports" ADD CONSTRAINT "impact_reports_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "impact_reports" ADD CONSTRAINT "impact_reports_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_impact_reports_v_version_highlights" ADD CONSTRAINT "_impact_reports_v_version_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_impact_reports_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_impact_reports_v" ADD CONSTRAINT "_impact_reports_v_parent_id_impact_reports_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."impact_reports"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_impact_reports_v" ADD CONSTRAINT "_impact_reports_v_version_initiative_id_initiatives_id_fk" FOREIGN KEY ("version_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_impact_reports_v" ADD CONSTRAINT "_impact_reports_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_impact_reports_v" ADD CONSTRAINT "_impact_reports_v_version_document_id_documents_id_fk" FOREIGN KEY ("version_document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_impact_stats" ADD CONSTRAINT "homepage_impact_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_homepage_v_version_impact_stats" ADD CONSTRAINT "_homepage_v_version_impact_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_homepage_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "initiatives_gallery_order_idx" ON "initiatives_gallery" USING btree ("_order");
  CREATE INDEX "initiatives_gallery_parent_id_idx" ON "initiatives_gallery" USING btree ("_parent_id");
  CREATE INDEX "initiatives_gallery_image_idx" ON "initiatives_gallery" USING btree ("image_id");
  CREATE UNIQUE INDEX "initiatives_slug_idx" ON "initiatives" USING btree ("slug");
  CREATE INDEX "initiatives_photo_idx" ON "initiatives" USING btree ("photo_id");
  CREATE INDEX "initiatives_updated_at_idx" ON "initiatives" USING btree ("updated_at");
  CREATE INDEX "initiatives_created_at_idx" ON "initiatives" USING btree ("created_at");
  CREATE INDEX "initiatives__status_idx" ON "initiatives" USING btree ("_status");
  CREATE INDEX "_initiatives_v_version_gallery_order_idx" ON "_initiatives_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_initiatives_v_version_gallery_parent_id_idx" ON "_initiatives_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_initiatives_v_version_gallery_image_idx" ON "_initiatives_v_version_gallery" USING btree ("image_id");
  CREATE INDEX "_initiatives_v_parent_idx" ON "_initiatives_v" USING btree ("parent_id");
  CREATE INDEX "_initiatives_v_version_version_slug_idx" ON "_initiatives_v" USING btree ("version_slug");
  CREATE INDEX "_initiatives_v_version_version_photo_idx" ON "_initiatives_v" USING btree ("version_photo_id");
  CREATE INDEX "_initiatives_v_version_version_updated_at_idx" ON "_initiatives_v" USING btree ("version_updated_at");
  CREATE INDEX "_initiatives_v_version_version_created_at_idx" ON "_initiatives_v" USING btree ("version_created_at");
  CREATE INDEX "_initiatives_v_version_version__status_idx" ON "_initiatives_v" USING btree ("version__status");
  CREATE INDEX "_initiatives_v_created_at_idx" ON "_initiatives_v" USING btree ("created_at");
  CREATE INDEX "_initiatives_v_updated_at_idx" ON "_initiatives_v" USING btree ("updated_at");
  CREATE INDEX "_initiatives_v_latest_idx" ON "_initiatives_v" USING btree ("latest");
  CREATE INDEX "_initiatives_v_autosave_idx" ON "_initiatives_v" USING btree ("autosave");
  CREATE INDEX "projects_gallery_order_idx" ON "projects_gallery" USING btree ("_order");
  CREATE INDEX "projects_gallery_parent_id_idx" ON "projects_gallery" USING btree ("_parent_id");
  CREATE INDEX "projects_gallery_image_idx" ON "projects_gallery" USING btree ("image_id");
  CREATE INDEX "projects_initiative_idx" ON "projects" USING btree ("initiative_id");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "projects" USING btree ("slug");
  CREATE INDEX "projects_photo_idx" ON "projects" USING btree ("photo_id");
  CREATE INDEX "projects_updated_at_idx" ON "projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE INDEX "_projects_v_version_gallery_order_idx" ON "_projects_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_projects_v_version_gallery_parent_id_idx" ON "_projects_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_gallery_image_idx" ON "_projects_v_version_gallery" USING btree ("image_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_initiative_idx" ON "_projects_v" USING btree ("version_initiative_id");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_version_photo_idx" ON "_projects_v" USING btree ("version_photo_id");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_autosave_idx" ON "_projects_v" USING btree ("autosave");
  CREATE INDEX "project_updates_initiative_idx" ON "project_updates" USING btree ("initiative_id");
  CREATE INDEX "project_updates_project_idx" ON "project_updates" USING btree ("project_id");
  CREATE INDEX "project_updates_photo_idx" ON "project_updates" USING btree ("photo_id");
  CREATE INDEX "project_updates_updated_at_idx" ON "project_updates" USING btree ("updated_at");
  CREATE INDEX "project_updates_created_at_idx" ON "project_updates" USING btree ("created_at");
  CREATE INDEX "project_updates__status_idx" ON "project_updates" USING btree ("_status");
  CREATE INDEX "_project_updates_v_parent_idx" ON "_project_updates_v" USING btree ("parent_id");
  CREATE INDEX "_project_updates_v_version_version_initiative_idx" ON "_project_updates_v" USING btree ("version_initiative_id");
  CREATE INDEX "_project_updates_v_version_version_project_idx" ON "_project_updates_v" USING btree ("version_project_id");
  CREATE INDEX "_project_updates_v_version_version_photo_idx" ON "_project_updates_v" USING btree ("version_photo_id");
  CREATE INDEX "_project_updates_v_version_version_updated_at_idx" ON "_project_updates_v" USING btree ("version_updated_at");
  CREATE INDEX "_project_updates_v_version_version_created_at_idx" ON "_project_updates_v" USING btree ("version_created_at");
  CREATE INDEX "_project_updates_v_version_version__status_idx" ON "_project_updates_v" USING btree ("version__status");
  CREATE INDEX "_project_updates_v_created_at_idx" ON "_project_updates_v" USING btree ("created_at");
  CREATE INDEX "_project_updates_v_updated_at_idx" ON "_project_updates_v" USING btree ("updated_at");
  CREATE INDEX "_project_updates_v_latest_idx" ON "_project_updates_v" USING btree ("latest");
  CREATE INDEX "_project_updates_v_autosave_idx" ON "_project_updates_v" USING btree ("autosave");
  CREATE INDEX "impact_reports_highlights_order_idx" ON "impact_reports_highlights" USING btree ("_order");
  CREATE INDEX "impact_reports_highlights_parent_id_idx" ON "impact_reports_highlights" USING btree ("_parent_id");
  CREATE INDEX "impact_reports_initiative_idx" ON "impact_reports" USING btree ("initiative_id");
  CREATE INDEX "impact_reports_project_idx" ON "impact_reports" USING btree ("project_id");
  CREATE INDEX "impact_reports_document_idx" ON "impact_reports" USING btree ("document_id");
  CREATE INDEX "impact_reports_updated_at_idx" ON "impact_reports" USING btree ("updated_at");
  CREATE INDEX "impact_reports_created_at_idx" ON "impact_reports" USING btree ("created_at");
  CREATE INDEX "impact_reports__status_idx" ON "impact_reports" USING btree ("_status");
  CREATE INDEX "_impact_reports_v_version_highlights_order_idx" ON "_impact_reports_v_version_highlights" USING btree ("_order");
  CREATE INDEX "_impact_reports_v_version_highlights_parent_id_idx" ON "_impact_reports_v_version_highlights" USING btree ("_parent_id");
  CREATE INDEX "_impact_reports_v_parent_idx" ON "_impact_reports_v" USING btree ("parent_id");
  CREATE INDEX "_impact_reports_v_version_version_initiative_idx" ON "_impact_reports_v" USING btree ("version_initiative_id");
  CREATE INDEX "_impact_reports_v_version_version_project_idx" ON "_impact_reports_v" USING btree ("version_project_id");
  CREATE INDEX "_impact_reports_v_version_version_document_idx" ON "_impact_reports_v" USING btree ("version_document_id");
  CREATE INDEX "_impact_reports_v_version_version_updated_at_idx" ON "_impact_reports_v" USING btree ("version_updated_at");
  CREATE INDEX "_impact_reports_v_version_version_created_at_idx" ON "_impact_reports_v" USING btree ("version_created_at");
  CREATE INDEX "_impact_reports_v_version_version__status_idx" ON "_impact_reports_v" USING btree ("version__status");
  CREATE INDEX "_impact_reports_v_created_at_idx" ON "_impact_reports_v" USING btree ("created_at");
  CREATE INDEX "_impact_reports_v_updated_at_idx" ON "_impact_reports_v" USING btree ("updated_at");
  CREATE INDEX "_impact_reports_v_latest_idx" ON "_impact_reports_v" USING btree ("latest");
  CREATE INDEX "_impact_reports_v_autosave_idx" ON "_impact_reports_v" USING btree ("autosave");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "homepage_impact_stats_order_idx" ON "homepage_impact_stats" USING btree ("_order");
  CREATE INDEX "homepage_impact_stats_parent_id_idx" ON "homepage_impact_stats" USING btree ("_parent_id");
  CREATE INDEX "_homepage_v_version_impact_stats_order_idx" ON "_homepage_v_version_impact_stats" USING btree ("_order");
  CREATE INDEX "_homepage_v_version_impact_stats_parent_id_idx" ON "_homepage_v_version_impact_stats" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_initiatives_fk" FOREIGN KEY ("initiatives_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_project_updates_fk" FOREIGN KEY ("project_updates_id") REFERENCES "public"."project_updates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_impact_reports_fk" FOREIGN KEY ("impact_reports_id") REFERENCES "public"."impact_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payments_preferred_initiative_idx" ON "payments" USING btree ("preferred_initiative");
  CREATE INDEX "payload_locked_documents_rels_initiatives_id_idx" ON "payload_locked_documents_rels" USING btree ("initiatives_id");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_id");
  CREATE INDEX "payload_locked_documents_rels_project_updates_id_idx" ON "payload_locked_documents_rels" USING btree ("project_updates_id");
  CREATE INDEX "payload_locked_documents_rels_impact_reports_id_idx" ON "payload_locked_documents_rels" USING btree ("impact_reports_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "initiatives_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "initiatives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_initiatives_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_initiatives_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "project_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_project_updates_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "impact_reports_highlights" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "impact_reports" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_impact_reports_v_version_highlights" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_impact_reports_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_impact_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_homepage_v_version_impact_stats" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "initiatives_gallery" CASCADE;
  DROP TABLE "initiatives" CASCADE;
  DROP TABLE "_initiatives_v_version_gallery" CASCADE;
  DROP TABLE "_initiatives_v" CASCADE;
  DROP TABLE "projects_gallery" CASCADE;
  DROP TABLE "projects" CASCADE;
  DROP TABLE "_projects_v_version_gallery" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "project_updates" CASCADE;
  DROP TABLE "_project_updates_v" CASCADE;
  DROP TABLE "impact_reports_highlights" CASCADE;
  DROP TABLE "impact_reports" CASCADE;
  DROP TABLE "_impact_reports_v_version_highlights" CASCADE;
  DROP TABLE "_impact_reports_v" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "homepage_impact_stats" CASCADE;
  DROP TABLE "_homepage_v_version_impact_stats" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_initiatives_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_projects_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_project_updates_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_impact_reports_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_documents_fk";
  
  DROP INDEX "payments_preferred_initiative_idx";
  DROP INDEX "payload_locked_documents_rels_initiatives_id_idx";
  DROP INDEX "payload_locked_documents_rels_projects_id_idx";
  DROP INDEX "payload_locked_documents_rels_project_updates_id_idx";
  DROP INDEX "payload_locked_documents_rels_impact_reports_id_idx";
  DROP INDEX "payload_locked_documents_rels_documents_id_idx";
  ALTER TABLE "payments" DROP COLUMN "preferred_initiative";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "initiatives_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "projects_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "project_updates_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "impact_reports_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "documents_id";
  ALTER TABLE "homepage" DROP COLUMN "impact_eyebrow";
  ALTER TABLE "homepage" DROP COLUMN "impact_title_line1";
  ALTER TABLE "homepage" DROP COLUMN "impact_title_line2";
  ALTER TABLE "homepage" DROP COLUMN "impact_body";
  ALTER TABLE "homepage" DROP COLUMN "impact_cta_label";
  ALTER TABLE "homepage" DROP COLUMN "impact_activities_title";
  ALTER TABLE "homepage" DROP COLUMN "impact_activities_body";
  ALTER TABLE "homepage" DROP COLUMN "impact_activities_cta";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_eyebrow";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_title_line1";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_title_line2";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_body";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_cta_label";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_activities_title";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_activities_body";
  ALTER TABLE "_homepage_v" DROP COLUMN "version_impact_activities_cta";
  ALTER TABLE "site_settings" DROP COLUMN "impact_section_enabled";
  DROP TYPE "public"."enum_initiatives_stage";
  DROP TYPE "public"."enum_initiatives_status";
  DROP TYPE "public"."enum__initiatives_v_version_stage";
  DROP TYPE "public"."enum__initiatives_v_version_status";
  DROP TYPE "public"."enum_projects_stage";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_version_stage";
  DROP TYPE "public"."enum__projects_v_version_status";
  DROP TYPE "public"."enum_project_updates_status";
  DROP TYPE "public"."enum__project_updates_v_version_status";
  DROP TYPE "public"."enum_impact_reports_status";
  DROP TYPE "public"."enum__impact_reports_v_version_status";`)
}
