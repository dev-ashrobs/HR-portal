# e-khushi HR

A web portal for data collection teams. Staff log their hours and share a Google Drive link. Managers check the work and approve the hours. The owner sees capacity and data collected, and pays approved hours every 15 days (1st to 15th, and 16th to the end of the month). The portal works in English and Hindi.

- **Front end:** static HTML, CSS and JavaScript (`index.html`, `app.js`), hosted on **GitHub Pages**. Vercel works too. There is no build step.
- **Back end:** Supabase, which provides the Postgres database, Google sign-in, video storage, live updates, and a small Edge Function that sends WhatsApp or SMS messages through Twilio. All access rules live in the database (`supabase/schema.sql`), so the browser never gets more data than the person is allowed to see.

## Files
| File | What it is |
|---|---|
| `index.html`, `app.js`, `assets/`, `vendor/` | The website |
| `config.js` | Your Supabase URL and public key, plus the demo video and phone settings |
| `CNAME`, `.nojekyll` | GitHub Pages: the custom domain www.e-khushi.com |
| `vercel.json` | Only needed if you host on Vercel instead |
| `supabase/schema.sql` | Database tables, access rules, message texts, reminders, video bucket |
| `supabase/cron.sql` | Schedules: send messages every 2 minutes, 7:30 PM reminders, payday alert |
| `supabase/functions/dispatch/index.ts` | Sends queued messages through Twilio (WhatsApp or SMS) |

## Joining flow
1. A person signs in with Google and fills in the form. It asks for their **mobile number** (a 10-digit Indian number gets +91 added), their payment details and their consent to WhatsApp/SMS updates.
2. If `verifyPhone` is on in `config.js`, they confirm their number with an SMS code.
3. They upload a **demo video of about 10 minutes** (8–12 minutes by default), or paste a Google Drive or YouTube link.
4. The owner, or a manager for staff, watches the demo, then **shortlists**, approves or declines the person.
5. Each step sends them a WhatsApp or SMS update in their language (English or Hindi).

## Automatic messages
| When | Who gets it |
|---|---|
| Application sent | Applicant ("upload your demo"), plus the owner |
| Demo uploaded | Owner, plus the manager if the person already has one |
| Shortlisted, approved, added to a team, or declined | The person |
| Work sent back with a note | Staff member |
| Marked paid | Staff member (at most one message per day) |
| 7:30 PM daily | Staff who haven't added today's work (not on Sundays); managers with checks waiting over 12 hours; applicants without a demo (every 2 days, for up to 15 days) |
| 9:00 AM on the 1st and 16th | Owner: how much to pay, and to how many people |

People who untick the consent box get no messages. The owner can see every message and its status under **Messages sent**.

## Who can do what

| | Staff | Manager | Owner |
|---|---|---|---|
| Apply to join, add payment details | ✓ | ✓ | |
| Add work (hours, Drive link) | Own only, once in a team | | |
| Edit or delete work | Own, until it is approved | | ✓ |
| Approve or reject work | | Own team, until it is paid | ✓ |
| Add people | | Approve applicants into own team; invite by email | Approve anyone; invite managers and staff |
| Set hourly rate | | For own team | ✓ |
| See bank or UPI details | Own only | ✗ | ✓ |
| Mark pay as paid | | | ✓ |

## Go-live steps

### 1. Supabase (database and sign-in)
1. Create a project at [supabase.com](https://supabase.com). Choose the **Mumbai (ap-south-1)** region and save the database password somewhere safe.
2. Go to **SQL Editor → New query**. Open `supabase/schema.sql`, change `OWNER_EMAIL_HERE` at the bottom to the owner's Google email, paste the whole file in and click **Run**.
3. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to `https://www.e-khushi.com`.
   - Under **Redirect URLs**, add `https://www.e-khushi.com/**` and `https://e-khushi.com/**`.
4. Go to **Project Settings → API**. Copy the **Project URL** and the **anon / publishable key** into `config.js`.

### 2. Google sign-in
1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project called `e-khushi`.
2. Go to **APIs & Services → OAuth consent screen**. Choose External, enter the app name `e-khushi HR` and your support email, then publish the app.
3. Go to **Credentials → Create credentials → OAuth client ID → Web application**:
   - Under **Authorized JavaScript origins**, add `https://www.e-khushi.com`.
   - Under **Authorized redirect URIs**, add `https://<your-project-ref>.supabase.co/auth/v1/callback`. The exact link is shown on Supabase's Google provider page.
4. In Supabase, go to **Authentication → Sign In / Providers → Google**. Turn it on and paste in the Client ID and Client Secret.

### 3. Demo video storage
`schema.sql` creates a private **demo-videos** bucket. Only the person, the owner and the right manager can watch each video.
- **Free plan:** Supabase caps uploads at **50 MB**, which fits about 10 minutes of video only if it's compressed (for example 480p). People can also paste a Google Drive link instead.
- **Pro plan (recommended for 10-minute videos):** go to **Storage → Settings**, set the upload limit to 500 MB, and set `maxVideoMB: 500` in `config.js`.

### 4. WhatsApp / SMS messages (Twilio)
1. Create a [Twilio](https://www.twilio.com) account. To test, use the WhatsApp Sandbox. For real use, register a WhatsApp sender, or buy an SMS number.
2. **India rules:** WhatsApp messages that start a conversation must use **templates approved by Meta**. Create one Twilio Content template for each message in `render_msg` (in `schema.sql`), then list their IDs in `TWILIO_TEMPLATES`. SMS to Indian numbers needs **DLT registration** of the sender and templates. If you'd rather use an Indian provider such as MSG91, only `sendTwilio()` in `dispatch/index.ts` needs to change.
3. Install the [Supabase CLI](https://supabase.com/docs/guides/cli), then run:
```
supabase login
supabase link --project-ref YOUR-PROJECT-REF
supabase secrets set DISPATCH_SECRET=make-up-a-long-random-string \
  TWILIO_ACCOUNT_SID=ACxxxxxxxx TWILIO_AUTH_TOKEN=xxxxxxxx \
  TWILIO_FROM=+14155238886 MSG_CHANNEL=whatsapp \
  TWILIO_TEMPLATES='{"apply_thanks":"HXxxxx","remind_log":"HXxxxx"}'
supabase functions deploy dispatch --no-verify-jwt
```
   Optional settings: `DRY_RUN=true` marks messages as sent without sending them (good for a first test), and `REQUIRE_VERIFIED_PHONE=true` only messages people who confirmed their number.
4. Go to **Database → Extensions** and turn on **pg_cron** and **pg_net**. Then open `supabase/cron.sql`, replace `YOUR-PROJECT-REF` and `YOUR-DISPATCH-SECRET` (use the same secret as above), and run it in the SQL Editor.
5. Optional phone check: go to **Authentication → Sign In / Providers → Phone**, turn it on with Twilio (Verify), then set `verifyPhone: true` in `config.js`.

### 5. GitHub Pages (hosting)
1. Upload every file in this folder to your GitHub repository. Keep the folder structure, including the hidden `.nojekyll` file.
2. Go to **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
3. Under **Custom domain**, enter `www.e-khushi.com`. The `CNAME` file already does this. Tick **Enforce HTTPS** once it's offered.
4. GitHub Pages only works with a **private** repository on a paid GitHub plan (Pro, Team or Enterprise). On a free account, make the repository public. That's safe here, because no secrets are in these files.

### 6. DNS (at your domain registrar)
| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR-GITHUB-USERNAME.github.io` |

Remove any old A or CNAME records for `@` and `www` first. If you host on Vercel instead, use the records Vercel shows: normally `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`.

### 7. First sign-in
Sign in at https://www.e-khushi.com with the owner's Google account and fill in the short form. That account becomes the owner automatically. Then use **Team → Add person** to invite managers by their Google email, or share the link so people can apply and you approve them under **New joiners**.

## Run it on your own computer
```
npx serve .
```
Add `http://localhost:3000` to Supabase's Redirect URLs and to Google's Authorized JavaScript origins while testing.

## Notes
- The anon key in `config.js` is meant to be public. The database rules in `schema.sql` are what protect the data, so never put the `service_role` key in this repository.
- Payment details are stored in their own table, which only the person themselves and the owner can read.
- Twilio keys live only in Supabase secrets. They are never in this repository or the browser.
- The money and approval rules are enforced in the database, not the browser. Rates are copied onto work at approval time, only the owner can mark work paid, paid work can't be changed, and staff can't edit approved work.
