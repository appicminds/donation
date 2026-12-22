# Webmail setup (comfortkwawmemorialfund.org/webmail)

Webmail gives each staff member their own address, such as `ama@comfortkwawmemorialfund.org`. They read, send and reply at `/webmail`, signing in with their domain address and password (a 2-step code is optional for staff whose only role is Mail; super admins and anyone with another role must use 2-step for Webmail too, as in the admin). Resend sends the mail and receives it: Resend accepts incoming mail for the domain and passes each message to the site through a webhook.

Do the steps in order. Each one is done once.

## 1. Resend: verify the domain for sending

1. Go to Resend → **Domains** → **Add domain** → `comfortkwawmemorialfund.org`.
2. Resend shows some DNS records: a DKIM `TXT` (`resend._domainkey`), plus an `MX` and a `TXT` for `send`. Add each one in Squarespace → Domains → DNS → **Custom records**, exactly as shown.
3. Click **Verify** in Resend and wait until it says _Verified_.

The existing root `TXT v=spf1 -all` and `_dmarc` records can stay. Resend signs mail with DKIM for the domain itself, so DMARC passes.

## 2. Resend: turn on receiving

1. In the domain's page in Resend, open **Receiving** (inbound) and enable it.
2. Resend shows an **MX record for the root (`@`)**. Add it in Squarespace as a custom record.
   - After this, **all** mail to any `@comfortkwawmemorialfund.org` address goes to Resend, and from there to Webmail. The domain has no other mailbox today, so nothing else changes.

## 3. Resend: webhook

1. Resend → **Webhooks** → **Add endpoint**.
2. URL: `https://comfortkwawmemorialfund.org/api/mail/webhook`
3. Events:
   - `email.received`
   - `email.sent`, `email.delivered`, `email.delivery_delayed`
   - `email.bounced`, `email.complained`, `email.failed`
   - `email.opened` (optional)
4. Save. Copy the **signing secret**, which starts with `whsec_`.

## 4. Resend: API key

The key must have **Full access**. A "sending only" key cannot read received mail. Create one under **API Keys** if the current key is sending-only.

## 5. Coolify: environment variables and storage

In the app → **Environment Variables**, set the following. Type the secrets into Coolify yourself; never paste them in chat or screenshots.

| Name                    | Value                                                                         |
| ----------------------- | ----------------------------------------------------------------------------- |
| `RESEND_API_KEY`        | the full-access key                                                           |
| `RESEND_WEBHOOK_SECRET` | the `whsec_…` secret from step 3                                              |
| `MAIL_DOMAIN`           | `comfortkwawmemorialfund.org`                                                 |
| `MAIL_FILES_DIR`        | `/app/mail-files`                                                             |
| `EMAIL_FROM_ADDRESS`    | `hello@comfortkwawmemorialfund.org` (site receipts then come from the domain) |

Then, in the app → **Persistent Storage**, add a volume:

- **Name:** `mail-files`
- **Destination path:** `/app/mail-files`

This keeps attachments safe across redeploys. Keep the existing `/app/media` volume.

**Redeploy.** The database tables are created automatically on start.

## 6. Add staff

In `/admin` → **Users** → **Create New**. This opens **Add staff member**:

1. Type the person's **full name**. Their domain address is filled in from the first name, for example `ali@comfortkwawmemorialfund.org`. If that one is taken, the form suggests `ali.raza@…`. You can change it.
2. Enter their **personal email**, for example their Gmail.
3. Tick their **roles**. **Mail (webmail)** is ticked already.
4. Click **Create and send invite**.

You don't set a password. The person gets an email at their personal address with a **Set your password** button, which works for 7 days. After choosing a password, they go straight to Webmail.

**Signing in.** Staff sign in at `https://comfortkwawmemorialfund.org/webmail` with their domain address; typing just `ali` also works. The admin panel is at `/admin`.

**2-step codes.**

- **Webmail:** optional. Each person can turn it on in **Webmail → Settings → Turn on 2-step verification**. Once it's on, they enter a code at every sign-in, and it can't be turned off.
- **Admin panel:** always required. The first time someone opens `/admin`, they set up a code with an authenticator app.

- **Lost or expired link:** open the person in **Users** and click **Send set-password link**.
- **Forgot password:** "Forgot password?" on the login page also sends the link to the person's **personal** email, so they can always get back in.
- **Catch-all:** for one person, for example whoever looks after `hello@`, tick **Also receive mail sent to unknown addresses** under **Webmail mailbox**. Mail sent to an address that has no mailbox then reaches them instead of being dropped.
- **Older accounts:** accounts made before this, for example with a Gmail login, keep working. To give one a mailbox, tick **Mail (webmail)** and set **Email address (before the @)**.

## 7. Check it works

- From `/webmail`, send a message to an outside Gmail address. In Gmail, open it, then use **⋮ → Show original**. `SPF`, `DKIM` and `DMARC` should say `PASS`. In Webmail, the message's badge should change to **Delivered**.
- Reply from Gmail. The reply appears in the same conversation within a few seconds. The page refreshes every 30 seconds by itself.
- Send to `test-unknown@comfortkwawmemorialfund.org`. It should reach the catch-all person.
- Resend → Webhooks → your endpoint should show deliveries with status `200`.

## How it behaves

- **Privacy.** Each person sees only their own mailbox, and even super admins cannot read others' mail. Message content is never written to the audit log; only "mail sent" with the recipients and subject is recorded.
- **Safety.** Incoming HTML is cleaned and shown in a locked frame with no scripts. Remote images, which senders use to track opens, stay hidden until you click _Display images_. Mail that fails the sender's DMARC/SPF checks goes to **Spam**.
- **Limits:**
  - 200 sent messages per person per day
  - 50 recipients per message
  - 25 MB per attachment, 35 MB per message
- **Undo send.** You have 5 seconds to undo after clicking Send.
- **Keyboard shortcuts.** Press `?` in Webmail for the list: `c` compose, `/` search, `j`/`k` move, `e` archive, `#` delete, `r` reply, `a` reply all, `f` forward.
- **Search.** Supports `from:`, `to:`, `subject:"…"`, `has:attachment`, `is:unread`, `is:starred`, `before:2026-01-01` and `after:2026-01-01`.

## Troubleshooting

| What you see                                    | Likely cause                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Webhook deliveries show `400 Invalid signature` | `RESEND_WEBHOOK_SECRET` doesn't match this endpoint's secret, or the app wasn't redeployed after setting it. |
| Webhook deliveries show `503`                   | `RESEND_WEBHOOK_SECRET`, `RESEND_API_KEY` or the database is not set.                                        |
| Webhook deliveries show `500`                   | Processing failed (often a sending-only API key). Check the app logs. Resend retries automatically.          |
| Banner "Your mailbox address is not set yet"    | Set **Email address (before the @)** on the user (step 6).                                                   |
| "Enter your 2-step code" page                   | This person turned 2-step on. Click **Enter code** and type the code from their authenticator app.           |
