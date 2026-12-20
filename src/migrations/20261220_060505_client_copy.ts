import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "contact_messages" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "public"."enum_contact_messages_topic";
  CREATE TYPE "public"."enum_contact_messages_topic" AS ENUM('contributions', 'international', 'tributes', 'initiatives', 'general', 'memorial', 'payment');
  ALTER TABLE "contact_messages" ALTER COLUMN "topic" SET DATA TYPE "public"."enum_contact_messages_topic" USING "topic"::"public"."enum_contact_messages_topic";
  ALTER TABLE "homepage" ALTER COLUMN "remembering_title" SET DEFAULT 'A Life of Love. A Legacy That Lives On.';
  ALTER TABLE "homepage" ALTER COLUMN "remembering_body" SET DEFAULT 'Comfort Kwaw was a loving mother, a teacher, a giver and a source of strength to those around her. Her kindness, wisdom and generosity touched many lives, and her teachings continue to live within those who knew and loved her.';
  ALTER TABLE "homepage" ALTER COLUMN "legacy_title" SET DEFAULT 'The Legacy She Left Behind';
  ALTER TABLE "homepage" ALTER COLUMN "legacy_body" SET DEFAULT 'This platform is dedicated to celebrating her life, preserving her memory and carrying forward the values she lived by. Though she is no longer physically with us, her love remains, her teachings endure, and her legacy continues.';
  ALTER TABLE "homepage" ALTER COLUMN "purpose_eyebrow" SET DEFAULT 'Purpose of Contributions';
  ALTER TABLE "homepage" ALTER COLUMN "purpose_title" SET DEFAULT 'How Contributions Support Her Legacy';
  ALTER TABLE "homepage" ALTER COLUMN "purpose_body" SET DEFAULT 'Contributions to the Comfort Kwaw Memorial Fund are intended to support the preservation of her memory and the development of memorial initiatives approved by the family. The family is committed to responsible administration of contributions in accordance with the fund’s established purposes.';
  ALTER TABLE "homepage" ALTER COLUMN "honor_title" SET DEFAULT 'Honor Her Legacy';
  ALTER TABLE "homepage" ALTER COLUMN "honor_body" SET DEFAULT 'Every contribution is an expression of remembrance. There is no obligation to contribute. Your prayers, memories, words of encouragement and expressions of love are equally appreciated.';
  ALTER TABLE "homepage" ALTER COLUMN "memories_title" SET DEFAULT 'Memories That Live Forever';
  ALTER TABLE "homepage" ALTER COLUMN "memories_body" SET DEFAULT 'Every person who knew Comfort Kwaw carries a unique memory of her. We invite family, friends, former students, colleagues and loved ones to share their personal memories and tributes.';
  ALTER TABLE "homepage" ALTER COLUMN "gallery_title" SET DEFAULT 'A Life Remembered Through Moments';
  ALTER TABLE "homepage" ALTER COLUMN "gallery_body" SET DEFAULT 'Every photograph tells a story. Every memory holds a part of her life.';
  ALTER TABLE "homepage" ALTER COLUMN "final_cta_title" SET DEFAULT 'Forever Loved. Forever Remembered.';
  ALTER TABLE "homepage" ALTER COLUMN "final_cta_body" SET DEFAULT 'Gone from our sight, but forever in our hearts.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_remembering_title" SET DEFAULT 'A Life of Love. A Legacy That Lives On.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_remembering_body" SET DEFAULT 'Comfort Kwaw was a loving mother, a teacher, a giver and a source of strength to those around her. Her kindness, wisdom and generosity touched many lives, and her teachings continue to live within those who knew and loved her.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_legacy_title" SET DEFAULT 'The Legacy She Left Behind';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_legacy_body" SET DEFAULT 'This platform is dedicated to celebrating her life, preserving her memory and carrying forward the values she lived by. Though she is no longer physically with us, her love remains, her teachings endure, and her legacy continues.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_purpose_eyebrow" SET DEFAULT 'Purpose of Contributions';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_purpose_title" SET DEFAULT 'How Contributions Support Her Legacy';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_purpose_body" SET DEFAULT 'Contributions to the Comfort Kwaw Memorial Fund are intended to support the preservation of her memory and the development of memorial initiatives approved by the family. The family is committed to responsible administration of contributions in accordance with the fund’s established purposes.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_honor_title" SET DEFAULT 'Honor Her Legacy';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_honor_body" SET DEFAULT 'Every contribution is an expression of remembrance. There is no obligation to contribute. Your prayers, memories, words of encouragement and expressions of love are equally appreciated.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_memories_title" SET DEFAULT 'Memories That Live Forever';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_memories_body" SET DEFAULT 'Every person who knew Comfort Kwaw carries a unique memory of her. We invite family, friends, former students, colleagues and loved ones to share their personal memories and tributes.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_gallery_title" SET DEFAULT 'A Life Remembered Through Moments';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_gallery_body" SET DEFAULT 'Every photograph tells a story. Every memory holds a part of her life.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_final_cta_title" SET DEFAULT 'Forever Loved. Forever Remembered.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_final_cta_body" SET DEFAULT 'Gone from our sight, but forever in our hearts.';
  ALTER TABLE "legacy_page" ALTER COLUMN "title" SET DEFAULT 'The Legacy She Left Behind';
  ALTER TABLE "legacy_page" ALTER COLUMN "opening" SET DEFAULT 'Comfort Kwaw’s greatest legacy lives in the hearts of those she loved, the people she taught and the lives she influenced.';
  ALTER TABLE "legacy_page" ALTER COLUMN "closing" SET DEFAULT 'These values remain the foundation of the legacy we seek to preserve and carry forward in her name.';
  ALTER TABLE "_legacy_page_v" ALTER COLUMN "version_title" SET DEFAULT 'The Legacy She Left Behind';
  ALTER TABLE "_legacy_page_v" ALTER COLUMN "version_opening" SET DEFAULT 'Comfort Kwaw’s greatest legacy lives in the hearts of those she loved, the people she taught and the lives she influenced.';
  ALTER TABLE "_legacy_page_v" ALTER COLUMN "version_closing" SET DEFAULT 'These values remain the foundation of the legacy we seek to preserve and carry forward in her name.';
  ALTER TABLE "memories" ADD COLUMN "country" varchar;`)

  // Client notes: replace stored copy only where it is still the old default text,
  // so anything an editor wrote by hand is left alone.
  await db.execute(sql`
  UPDATE "homepage" SET "remembering_title" = 'A Life of Love. A Legacy That Lives On.' WHERE "remembering_title" = 'A Life of Grace, Love and Kindness';
  UPDATE "homepage" SET "remembering_body" = 'Comfort Kwaw was a loving mother, a teacher, a giver and a source of strength to those around her. Her kindness, wisdom and generosity touched many lives, and her teachings continue to live within those who knew and loved her.' WHERE "remembering_body" = 'Comfort Kwaw will forever be remembered with love and gratitude. Through the memories shared by family, friends, and all those whose lives she touched, her light continues to shine.';
  UPDATE "homepage" SET "legacy_title" = 'The Legacy She Left Behind' WHERE "legacy_title" = 'A Legacy That Continues to Inspire';
  UPDATE "homepage" SET "legacy_body" = 'This platform is dedicated to celebrating her life, preserving her memory and carrying forward the values she lived by. Though she is no longer physically with us, her love remains, her teachings endure, and her legacy continues.' WHERE "legacy_body" = 'Comfort Kwaw was deeply loved and will always hold a special place in the hearts of her family and those who knew her. We remember her with gratitude, honor her with love, and cherish the moments that made her life so meaningful.';
  UPDATE "homepage" SET "purpose_eyebrow" = 'Purpose of Contributions' WHERE "purpose_eyebrow" = 'The Purpose Behind Her Legacy';
  UPDATE "homepage" SET "purpose_title" = 'How Contributions Support Her Legacy' WHERE "purpose_title" = 'Turning Love Into Hope';
  UPDATE "homepage" SET "purpose_body" = 'Contributions to the Comfort Kwaw Memorial Fund are intended to support the preservation of her memory and the development of memorial initiatives approved by the family. The family is committed to responsible administration of contributions in accordance with the fund’s established purposes.' WHERE "purpose_body" = 'In remembering Comfort, her family hopes to create something meaningful beyond memories. Her legacy inspires a commitment to helping deserving individuals and families facing difficult medical circumstances, so that others may find hope and support when they need it most.';
  UPDATE "homepage" SET "honor_title" = 'Honor Her Legacy' WHERE "honor_title" = 'Honor Her Memory';
  UPDATE "homepage" SET "honor_body" = 'Every contribution is an expression of remembrance. There is no obligation to contribute. Your prayers, memories, words of encouragement and expressions of love are equally appreciated.' WHERE "honor_body" = 'Honor the memory of Comfort Kwaw with a heartfelt gift. Every expression of love and remembrance is deeply appreciated.';
  UPDATE "homepage" SET "memories_title" = 'Memories That Live Forever' WHERE "memories_title" = 'Memories & Messages';
  UPDATE "homepage" SET "memories_body" = 'Every person who knew Comfort Kwaw carries a unique memory of her. We invite family, friends, former students, colleagues and loved ones to share their personal memories and tributes.' WHERE "memories_body" = 'Share a cherished memory, a kind word, or a heartfelt message as we remember Comfort together.';
  UPDATE "homepage" SET "gallery_title" = 'A Life Remembered Through Moments' WHERE "gallery_title" = 'Photo Gallery';
  UPDATE "homepage" SET "gallery_body" = 'Every photograph tells a story. Every memory holds a part of her life.' WHERE "gallery_body" = 'A collection of meaningful moments celebrating the life of Comfort Kwaw.';
  UPDATE "homepage" SET "final_cta_title" = 'Forever Loved. Forever Remembered.' WHERE "final_cta_title" = 'Forever Comfort. Forever Loved.';
  UPDATE "homepage" SET "final_cta_body" = 'Gone from our sight, but forever in our hearts.' WHERE "final_cta_body" = 'Join us in remembering a remarkable woman whose love will always remain with us.';
  UPDATE "_homepage_v" SET "version_remembering_title" = 'A Life of Love. A Legacy That Lives On.' WHERE "version_remembering_title" = 'A Life of Grace, Love and Kindness' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_remembering_body" = 'Comfort Kwaw was a loving mother, a teacher, a giver and a source of strength to those around her. Her kindness, wisdom and generosity touched many lives, and her teachings continue to live within those who knew and loved her.' WHERE "version_remembering_body" = 'Comfort Kwaw will forever be remembered with love and gratitude. Through the memories shared by family, friends, and all those whose lives she touched, her light continues to shine.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_legacy_title" = 'The Legacy She Left Behind' WHERE "version_legacy_title" = 'A Legacy That Continues to Inspire' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_legacy_body" = 'This platform is dedicated to celebrating her life, preserving her memory and carrying forward the values she lived by. Though she is no longer physically with us, her love remains, her teachings endure, and her legacy continues.' WHERE "version_legacy_body" = 'Comfort Kwaw was deeply loved and will always hold a special place in the hearts of her family and those who knew her. We remember her with gratitude, honor her with love, and cherish the moments that made her life so meaningful.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_purpose_eyebrow" = 'Purpose of Contributions' WHERE "version_purpose_eyebrow" = 'The Purpose Behind Her Legacy' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_purpose_title" = 'How Contributions Support Her Legacy' WHERE "version_purpose_title" = 'Turning Love Into Hope' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_purpose_body" = 'Contributions to the Comfort Kwaw Memorial Fund are intended to support the preservation of her memory and the development of memorial initiatives approved by the family. The family is committed to responsible administration of contributions in accordance with the fund’s established purposes.' WHERE "version_purpose_body" = 'In remembering Comfort, her family hopes to create something meaningful beyond memories. Her legacy inspires a commitment to helping deserving individuals and families facing difficult medical circumstances, so that others may find hope and support when they need it most.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_honor_title" = 'Honor Her Legacy' WHERE "version_honor_title" = 'Honor Her Memory' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_honor_body" = 'Every contribution is an expression of remembrance. There is no obligation to contribute. Your prayers, memories, words of encouragement and expressions of love are equally appreciated.' WHERE "version_honor_body" = 'Honor the memory of Comfort Kwaw with a heartfelt gift. Every expression of love and remembrance is deeply appreciated.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_memories_title" = 'Memories That Live Forever' WHERE "version_memories_title" = 'Memories & Messages' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_memories_body" = 'Every person who knew Comfort Kwaw carries a unique memory of her. We invite family, friends, former students, colleagues and loved ones to share their personal memories and tributes.' WHERE "version_memories_body" = 'Share a cherished memory, a kind word, or a heartfelt message as we remember Comfort together.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_gallery_title" = 'A Life Remembered Through Moments' WHERE "version_gallery_title" = 'Photo Gallery' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_gallery_body" = 'Every photograph tells a story. Every memory holds a part of her life.' WHERE "version_gallery_body" = 'A collection of meaningful moments celebrating the life of Comfort Kwaw.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_final_cta_title" = 'Forever Loved. Forever Remembered.' WHERE "version_final_cta_title" = 'Forever Comfort. Forever Loved.' AND "latest" = true;
  UPDATE "_homepage_v" SET "version_final_cta_body" = 'Gone from our sight, but forever in our hearts.' WHERE "version_final_cta_body" = 'Join us in remembering a remarkable woman whose love will always remain with us.' AND "latest" = true;
  UPDATE "legacy_page" SET "title" = 'The Legacy She Left Behind' WHERE "title" = 'Her Eternal Legacy';
  UPDATE "legacy_page" SET "opening" = 'Comfort Kwaw’s greatest legacy lives in the hearts of those she loved, the people she taught and the lives she influenced.' WHERE "opening" = 'A life of love, faith, and grace. A memory treasured forever.';
  UPDATE "legacy_page" SET "closing" = 'These values remain the foundation of the legacy we seek to preserve and carry forward in her name.' WHERE "closing" = 'Though we miss her presence, the love she shared remains part of us. Forever Comfort. Forever loved. Forever remembered.';
  UPDATE "_legacy_page_v" SET "version_title" = 'The Legacy She Left Behind' WHERE "version_title" = 'Her Eternal Legacy' AND "latest" = true;
  UPDATE "_legacy_page_v" SET "version_opening" = 'Comfort Kwaw’s greatest legacy lives in the hearts of those she loved, the people she taught and the lives she influenced.' WHERE "version_opening" = 'A life of love, faith, and grace. A memory treasured forever.' AND "latest" = true;
  UPDATE "_legacy_page_v" SET "version_closing" = 'These values remain the foundation of the legacy we seek to preserve and carry forward in her name.' WHERE "version_closing" = 'Though we miss her presence, the love she shared remains part of us. Forever Comfort. Forever loved. Forever remembered.' AND "latest" = true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "contact_messages" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "public"."enum_contact_messages_topic";
  CREATE TYPE "public"."enum_contact_messages_topic" AS ENUM('memorial', 'payment', 'general');
  ALTER TABLE "contact_messages" ALTER COLUMN "topic" SET DATA TYPE "public"."enum_contact_messages_topic" USING "topic"::"public"."enum_contact_messages_topic";
  ALTER TABLE "homepage" ALTER COLUMN "remembering_title" SET DEFAULT 'A Life of Grace, Love and Kindness';
  ALTER TABLE "homepage" ALTER COLUMN "remembering_body" SET DEFAULT 'Comfort Kwaw will forever be remembered with love and gratitude. Through the memories shared by family, friends, and all those whose lives she touched, her light continues to shine.';
  ALTER TABLE "homepage" ALTER COLUMN "legacy_title" SET DEFAULT 'A Legacy That Continues to Inspire';
  ALTER TABLE "homepage" ALTER COLUMN "legacy_body" SET DEFAULT 'Comfort Kwaw was deeply loved and will always hold a special place in the hearts of her family and those who knew her. We remember her with gratitude, honor her with love, and cherish the moments that made her life so meaningful.';
  ALTER TABLE "homepage" ALTER COLUMN "purpose_eyebrow" SET DEFAULT 'The Purpose Behind Her Legacy';
  ALTER TABLE "homepage" ALTER COLUMN "purpose_title" SET DEFAULT 'Turning Love Into Hope';
  ALTER TABLE "homepage" ALTER COLUMN "purpose_body" SET DEFAULT 'In remembering Comfort, her family hopes to create something meaningful beyond memories. Her legacy inspires a commitment to helping deserving individuals and families facing difficult medical circumstances, so that others may find hope and support when they need it most.';
  ALTER TABLE "homepage" ALTER COLUMN "honor_title" SET DEFAULT 'Honor Her Memory';
  ALTER TABLE "homepage" ALTER COLUMN "honor_body" SET DEFAULT 'Honor the memory of Comfort Kwaw with a heartfelt gift. Every expression of love and remembrance is deeply appreciated.';
  ALTER TABLE "homepage" ALTER COLUMN "memories_title" SET DEFAULT 'Memories & Messages';
  ALTER TABLE "homepage" ALTER COLUMN "memories_body" SET DEFAULT 'Share a cherished memory, a kind word, or a heartfelt message as we remember Comfort together.';
  ALTER TABLE "homepage" ALTER COLUMN "gallery_title" SET DEFAULT 'Photo Gallery';
  ALTER TABLE "homepage" ALTER COLUMN "gallery_body" SET DEFAULT 'A collection of meaningful moments celebrating the life of Comfort Kwaw.';
  ALTER TABLE "homepage" ALTER COLUMN "final_cta_title" SET DEFAULT 'Forever Comfort. Forever Loved.';
  ALTER TABLE "homepage" ALTER COLUMN "final_cta_body" SET DEFAULT 'Join us in remembering a remarkable woman whose love will always remain with us.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_remembering_title" SET DEFAULT 'A Life of Grace, Love and Kindness';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_remembering_body" SET DEFAULT 'Comfort Kwaw will forever be remembered with love and gratitude. Through the memories shared by family, friends, and all those whose lives she touched, her light continues to shine.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_legacy_title" SET DEFAULT 'A Legacy That Continues to Inspire';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_legacy_body" SET DEFAULT 'Comfort Kwaw was deeply loved and will always hold a special place in the hearts of her family and those who knew her. We remember her with gratitude, honor her with love, and cherish the moments that made her life so meaningful.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_purpose_eyebrow" SET DEFAULT 'The Purpose Behind Her Legacy';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_purpose_title" SET DEFAULT 'Turning Love Into Hope';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_purpose_body" SET DEFAULT 'In remembering Comfort, her family hopes to create something meaningful beyond memories. Her legacy inspires a commitment to helping deserving individuals and families facing difficult medical circumstances, so that others may find hope and support when they need it most.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_honor_title" SET DEFAULT 'Honor Her Memory';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_honor_body" SET DEFAULT 'Honor the memory of Comfort Kwaw with a heartfelt gift. Every expression of love and remembrance is deeply appreciated.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_memories_title" SET DEFAULT 'Memories & Messages';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_memories_body" SET DEFAULT 'Share a cherished memory, a kind word, or a heartfelt message as we remember Comfort together.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_gallery_title" SET DEFAULT 'Photo Gallery';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_gallery_body" SET DEFAULT 'A collection of meaningful moments celebrating the life of Comfort Kwaw.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_final_cta_title" SET DEFAULT 'Forever Comfort. Forever Loved.';
  ALTER TABLE "_homepage_v" ALTER COLUMN "version_final_cta_body" SET DEFAULT 'Join us in remembering a remarkable woman whose love will always remain with us.';
  ALTER TABLE "legacy_page" ALTER COLUMN "title" SET DEFAULT 'Her Eternal Legacy';
  ALTER TABLE "legacy_page" ALTER COLUMN "opening" SET DEFAULT 'A life of love, faith, and grace. A memory treasured forever.';
  ALTER TABLE "legacy_page" ALTER COLUMN "closing" SET DEFAULT 'Though we miss her presence, the love she shared remains part of us. Forever Comfort. Forever loved. Forever remembered.';
  ALTER TABLE "_legacy_page_v" ALTER COLUMN "version_title" SET DEFAULT 'Her Eternal Legacy';
  ALTER TABLE "_legacy_page_v" ALTER COLUMN "version_opening" SET DEFAULT 'A life of love, faith, and grace. A memory treasured forever.';
  ALTER TABLE "_legacy_page_v" ALTER COLUMN "version_closing" SET DEFAULT 'Though we miss her presence, the love she shared remains part of us. Forever Comfort. Forever loved. Forever remembered.';
  ALTER TABLE "memories" DROP COLUMN "country";`)
}
