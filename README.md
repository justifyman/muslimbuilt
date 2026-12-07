# bayin

A creative community for Muslims: a forum with communities, a curated directory, a masonry gallery, projects, collaboration requests and opportunities, all in one place.

Built with Next.js 16 (App Router, Cache Components), PostgreSQL via Drizzle ORM, Tailwind CSS 4 and shadcn/ui.

## Quick start

Requires Node.js 22.9 or newer (the npm scripts use `--env-file-if-exists`). No Docker is needed: local development runs an embedded PostgreSQL 17 server.

```bash
npm install
cp .env.example .env.local   # defaults work as-is for local development
npm run dev                  # starts Postgres, applies migrations, runs next dev
npm run db:seed              # in a second terminal: load demo content (first run only)
```

Open http://localhost:3000.

### Demo accounts

Every seeded account uses the password **`bayin-demo`**.

| Username | Notes |
| --- | --- |
| `amina` | Admin. Can feature directory listings and opportunities, and remove any content. |
| `yusuf_r`, `nadia`, `omarf`, `sarahaddad`, `ibrahimd`, `laylak`, … | Regular members with posts, gallery work, projects and listings. |

All seeded people, organisations and products are fictional, and the artwork is generated.

To wipe everything and reseed, run `npm run db:seed -- --reset`. This deletes **all** users and content. When uploads are stored locally it also deletes `.data/uploads`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the embedded database (when `LOCAL_PG=1`), runs migrations, then `next dev`. |
| `npm run build` / `npm start` | Production build and server. |
| `npm run db:up` | Starts only the embedded database. |
| `npm run db:migrate` | Applies migrations in `drizzle/` to `DATABASE_URL`. |
| `npm run db:generate` | Generates a new migration after editing `src/db/schema.ts`. |
| `npm run db:seed` | Seeds demo content if the database is empty (`-- --reset` to start over). |
| `npm run db:studio` | Opens Drizzle Studio to browse the data. |
| `npm run admin -- promote <username>` | Makes someone an admin (`demote` reverses it). |
| `npm run admin -- reset-password <username>` | Sets a random temporary password, prints it and signs that person out everywhere. |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript checks. |

## Configuration

All settings are environment variables. See `.env.example`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string. |
| `LOCAL_PG` | Local only | `1` makes `npm run dev` start the embedded Postgres described by `DATABASE_URL`. Set `0` when using a hosted database. |
| `NEXT_PUBLIC_APP_URL` | Yes | Public site URL, used for share links and metadata. |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_STORAGE_BUCKET` | For serverless hosts | When all three are set, uploads go to Supabase Storage. Otherwise they go to local disk. A legacy `SUPABASE_SERVICE_ROLE_KEY` is accepted in place of the secret key. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | Turns on "Continue with Google". See [Google and Discord sign-in](#google-and-discord-sign-in). |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | No | Turns on "Continue with Discord". |
| `UPLOAD_DIR` | No | Local upload folder (default `.data/uploads`). |

### Deploying with Supabase

bayin uses Supabase as a **Postgres database and file store only**. The app connects to Postgres directly and does its own sign-in, so the browser never talks to Supabase's Data API and no Supabase key is ever sent to it.

1. **Database.** Create a Supabase project. Copy the *Transaction pooler* connection string (Connect → Transaction pooler, port 6543) into `DATABASE_URL`, with the database password filled in, and set `LOCAL_PG=0`. The client already disables prepared statements, as the pooler requires.
2. **Schema.** From your machine, run `npm run db:migrate` once with that `DATABASE_URL`. Besides the tables, the migrations:
   - enable `pg_trgm` (in the `extensions` schema) for search;
   - turn on Row Level Security for every table, with no policies, and revoke all table, sequence and function privileges from the `anon` and `authenticated` roles, including on tables created later. The public API keys therefore can't read or write anything, even if someone finds your project URL. The app is unaffected, because it connects as the database owner.
3. **Storage.** In Storage, create a **public** bucket (e.g. `bayin-uploads`). In its settings, set the file size limit to **50 MB** and the allowed MIME types to `image/webp, video/mp4, video/webm, video/quicktime`. Images are re-encoded to WebP by the server, so no other image types ever reach the bucket.
4. **Keys.** In Project Settings → API Keys, create a **secret key** (`sb_secret_…`). Set `SUPABASE_URL` (the project URL, `https://<ref>.supabase.co`), `SUPABASE_SECRET_KEY` and `SUPABASE_STORAGE_BUCKET` on your host. Never give them a `NEXT_PUBLIC_` prefix: the secret key bypasses all access rules and must stay on the server.
5. **App.** Set `NEXT_PUBLIC_APP_URL` to the deployed URL, then build and deploy. `SUPABASE_URL` must be set **at build time** too, because it goes into the Content-Security-Policy header that lets browsers load and upload media.
6. **First admin.** Sign up on the live site, then run `npm run admin -- promote <your-username>` with the production `DATABASE_URL`.

Don't seed production. `npm run db:seed` refuses to touch a non-local database unless you pass `-- --allow-remote`, and even then the demo accounts get random passwords and no admin.

The Supabase Security Advisor will list every table as "RLS enabled, no policy". That is intentional and safe: no policy means the API roles are denied everything. If you'd rather switch the Data API off entirely, you can, under Project Settings → Data API, because bayin doesn't use it.

Local-disk uploads work only on a single long-running server with a persistent disk. On Vercel or any other serverless host, configure Supabase Storage. Otherwise uploaded files are lost between invocations. Serverless hosts also cap request bodies (Vercel: 4.5 MB), so photos over 4 MB are downscaled in the browser before upload, and videos are uploaded from the browser straight to Supabase through a short-lived signed URL that the server issues after checking the file type and size.

### Google and Discord sign-in

The login and signup screens offer "Continue with Google" and "Continue with Discord". Each one works once its client ID and secret are set. Until then the button is shown disabled in development, with the missing variables named under it, and left out in production.

1. **Google.** In the Google Cloud console, open APIs & Services → OAuth consent screen and set up the app (scopes: `openid`, `email`, `profile`). Then go to Credentials → Create credentials → OAuth client ID → *Web application*, and add the authorized redirect URI `<NEXT_PUBLIC_APP_URL>/api/auth/google/callback`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
2. **Discord.** In the Discord Developer Portal, create an application, open OAuth2, add the redirect `<NEXT_PUBLIC_APP_URL>/api/auth/discord/callback`, and copy the client ID and secret into `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET`.
3. Add a redirect URI for every address you use, such as `http://localhost:3000/...` for development and your live domain for production, and keep `NEXT_PUBLIC_APP_URL` set to the address in use, since the app sends it as the redirect URI.

How it behaves:

- The first sign-in creates a bayin account from the provider's name and **verified** email, with a free username based on it, and goes to onboarding. Later sign-ins with the same provider account log into that bayin account.
- If the email already belongs to a bayin account, the provider account is **not** linked automatically, because that would let anyone who controls the email at the provider take over the account. The person is asked to log in with their password instead.
- Accounts made this way have no password. They can set one in Settings → Edit profile and then also log in with email or username.
- The flow uses `state` and PKCE, kept in a 10-minute `httpOnly` cookie. The client secret never leaves the server.

## Security

- **Accounts.** Passwords are hashed with scrypt. Google and Discord sign-in use the authorization-code flow with `state` and PKCE and only accept verified emails. Sessions are random 256-bit tokens kept in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production); only their SHA-256 hash is stored. Changing your password signs out your other sessions.
- **Rate limits.** Stored in the database, so they hold across serverless instances. Sign-in allows 10 attempts per account and 50 per IP every 15 minutes, sign-up 10 per IP per hour, and posting, commenting, uploading and the like have generous hourly caps per user.
- **Authorization.** Every Server Action re-checks who is signed in and whether they own, moderate or administer the thing they're changing; input is validated with zod. Next.js rejects cross-site Server Action calls.
- **Content.** Markdown is rendered without raw HTML, and script links such as `javascript:` are stripped. Website fields accept only `http(s)` (and `mailto` where an email makes sense). Uploads are checked by their actual bytes, not their file name. Images are re-encoded; SVG is not accepted.
- **Headers.** Content-Security-Policy, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy and HSTS in production. Locally stored files are served sandboxed.
- **Secrets.** Only `NEXT_PUBLIC_APP_URL` reaches the browser. Keep `.env.local` out of version control.

## What's not configured

These need an external service that isn't set up, so they are **not implemented**. There are no buttons for them in the UI.

- **Password reset and email verification** need an email provider (e.g. Resend or Postmark), so the login screen has no "Forgot password?" link. Signed-in users can change their password in Settings. For a forgotten password, run `npm run admin -- reset-password <username>` and pass the temporary password on.
- **Email notifications.** Notifications are in-app only: follows, comments, replies, likes, collaboration interest, being added as a contributor, and being made a moderator. The unread count is fetched on page load. There is no live push.
- **Google and Discord sign-in** are built but need their client IDs and secrets (see [above](#google-and-discord-sign-in)). Authentication is built in (scrypt password hashes plus database sessions in an `httpOnly` cookie), not Supabase Auth. Linking a provider to an existing password account isn't offered yet.

Other limitations to know about:

- **Search** uses substring matching with trigram indexes, not ranked full-text search.
- **No spam filtering or report flow** beyond the rate limits above. Authors can remove their own content, community moderators can remove posts and comments in their community, and admins can remove anything.
- **Uploads.** Images up to 12 MB are re-encoded to WebP, with thumbnails for gallery work. Gallery items can also be short videos (MP4, WebM or MOV, up to 50 MB, the Supabase free-plan file limit), which are stored as uploaded.

## Project layout

```
src/
  app/
    (app)/(feed)/     Three-column pages: home feed, communities, posts, notifications
    (app)/(wide)/     Two-column pages: directory, gallery, projects, collaborations,
                      opportunities, profiles, search, saved, settings
    (auth)/           Sign in and sign up
    (onboarding)/     First-run onboarding
    api/              Uploads, file serving and search suggestions
  components/         UI grouped by feature (feed, directory, gallery, projects, …)
  db/schema.ts        Drizzle schema, the single source of truth for the data model
  lib/actions/        Server Actions (all writes; each one checks auth and validates with zod)
  lib/queries/        Read queries used by Server Components
drizzle/              SQL migrations
scripts/              Dev server wrapper, embedded Postgres, migrations and seed
```
