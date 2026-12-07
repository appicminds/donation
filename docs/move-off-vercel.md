# Moving everything to the Hostinger server (no Vercel, no Neon)

After this, the whole site runs on the Hostinger VPS under Coolify: the app, its PostgreSQL database and the uploaded photos. Stripe, Resend and Cloudflare Turnstile stay as they are (they were never on Vercel).

| Part     | Before                | After                                     |
| -------- | --------------------- | ----------------------------------------- |
| App      | Vercel                | Coolify application (Dockerfile)          |
| Database | Neon (via Vercel)     | Coolify PostgreSQL on the same server     |
| Photos   | Vercel Blob (private) | Coolify persistent volume at `/app/media` |

Photos stay private: Payload serves every file through `/api/media/file/…` and checks the Media access rules first, from disk exactly as it did from Blob.

Do the steps in order. Nothing on Vercel is switched off until step 9, so you can stop at any point and the old site still works.

## 1. Create the database

1. Coolify → your project → **production** → **+ New** → **Database** → **PostgreSQL**.
2. Pick version **17** (the same major version as Neon; if Neon shows 16 or 18, pick that).
3. Leave **Make it publicly available** off: only the app on this server talks to it.
4. **Start** it. When it's running, copy the **Postgres URL (internal)**. It looks like `postgres://postgres:…@<id>:5432/postgres`.

## 2. Copy the data from Neon

1. Neon console → your project → **Connect** → turn **Connection pooling off** → copy that direct `postgresql://…` URL.
2. Coolify → the PostgreSQL database → **Terminal** → connect to its container, then run (paste the Neon URL between the quotes):

```bash
pg_dump --format=custom --no-owner --no-privileges --dbname='NEON_DIRECT_URL' --file=/tmp/neon.dump
```

```bash
pg_restore --no-owner --no-privileges --exit-on-error -U postgres -d postgres /tmp/neon.dump
```

```bash
psql -U postgres -d postgres -c "select count(*) from users;"
```

The last command should print the number of admin and donor accounts. If `pg_dump` stops with "server version mismatch", delete the database resource and create it again with Neon's version.

## 3. Give the app a disk for photos

Coolify → the application → **Persistent Storage** → **+ Add** → **Volume**:

- **Name:** `media`
- **Destination path:** `/app/media`

## 4. Point the app at the new database

Coolify → the application → **Environment Variables**:

- `DATABASE_URL` = the **internal** URL from step 1.
- **Delete** `BLOB_READ_WRITE_TOKEN`. While it is set, the app keeps storing photos on Vercel Blob.

## 5. Deploy

Click **Deploy** (or **Redeploy**). On start the app applies any pending database migrations by itself.

## 6. Copy the photos from Vercel Blob

1. Vercel → **Storage** → `donation-blob` → copy `BLOB_READ_WRITE_TOKEN` (this is the last time it's needed).
2. Coolify → the application → **Terminal** → connect to the app container, then run:

```bash
BLOB_READ_WRITE_TOKEN='vercel_blob_rw_...' node scripts/blob-export.mjs /app/media
```

It prints each file and ends with `Done: N copied, 0 already there, 0 failed`. Running it again is safe: files already copied are skipped.

## 7. Check before the DNS switch

- **/admin** → sign in → **Media**: existing photos show their thumbnails.
- Upload a test photo, **Redeploy**, and check it's still there (proves the volume works). Delete the test photo.
- The homepage shows the real CMS content.

## 8. Switch the DNS

Squarespace → Domains → DNS: delete the **Squarespace Defaults** preset, keep **Domain Connect** and **Email Security**, and add:

| Type | Name  | Data           |
| ---- | ----- | -------------- |
| A    | `@`   | `177.7.46.218` |
| A    | `www` | `177.7.46.218` |

Coolify gets the HTTPS certificate on its own once the domain points at the server (minutes, up to an hour).

If anyone used the old Vercel site after step 2, repeat step 2 first with `pg_restore --clean --if-exists …` so the newest data comes across.

## 9. Switch Vercel off

Only once the site works on the domain:

1. Stripe → Developers → Webhooks: **disable** the `donation-henna-tau.vercel.app` endpoint.
2. Vercel → the `donation` project → **Settings** → **Pause** (or delete) the project.
3. After a week with no problems, take a last Neon backup (`scripts/db-backup.sh`), then delete the Neon project and the `donation-blob` store.

## 10. Backups on the server

- **Database:** Coolify → PostgreSQL → **Backups** → add a daily schedule (keep at least 14). Add an S3 destination in Coolify (e.g. Cloudflare R2 or Backblaze B2) so copies also live off the server.
- **Photos and everything else:** Hostinger → VPS → **Backups & monitoring**: keep the automatic backups on, and take a **snapshot** before any big change.
