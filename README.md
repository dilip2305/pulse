# Pulse

Pulse is a Next.js + InsForge app that helps creators ship LinkedIn content on
autopilot — generate post ideas with AI, draft them, queue them, and let an
InsForge-driven scheduler publish each one to LinkedIn at the right time.

## Getting Started

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Required environment variables

Copy `.env.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_INSFORGE_URL` — your InsForge backend URL (`https://<app>.<region>.insforge.app`)
- `INSFORGE_ANON_KEY` — InsForge anon key for the project
- `NEXT_PUBLIC_APP_URL` — base URL of this app (used as the LinkedIn OAuth redirect)
- `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` — credentials for your
LinkedIn developer app, with both **Sign In with LinkedIn using OpenID
Connect** and **Share on LinkedIn** products enabled. The redirect
`${NEXT_PUBLIC_APP_URL}/api/linkedin/callback` must be registered.

## Database migrations

Schema is checked into `[migrations/](migrations)` and applied with the
InsForge CLI:

```bash
npx @insforge/cli db migrations up --all
```

## Scheduler — InsForge edge function + cron

The `/app/schedule` page lets users compose drafts, queue them, and configure
when to publish. Actual publishing happens in a dedicated InsForge edge
function (`[insforge/functions/scheduler-tick/index.ts](insforge/functions/scheduler-tick/index.ts)`)
called by a 1-minute InsForge schedule.

### One-time setup

1. **Store secrets** so the function can read them via `Deno.env.get` and
  the schedule can reference them with `${{secrets.NAME}}`:
2. **Deploy the function**:
  ```bash
   npx @insforge/cli functions deploy scheduler-tick
  ```
3. **Create the schedule** that fires every minute and authenticates with the
  shared secret:
4. **Verify**:
  ```bash
   npx @insforge/cli functions list
   npx @insforge/cli schedules list
   npx @insforge/cli schedules logs <id>
  ```

### How it works

On every tick the function:

1. Authenticates the inbound request against `SCHEDULER_SECRET`.
2. Reads up to 25 due rows from `scheduled_posts` (`status='queued'` AND
  `scheduled_at <= now()`).
3. Optimistically claims each row by transitioning it to `'publishing'`
  (rows that don't update were claimed by an overlapping tick).
4. Loads the matching `linkedin_connections` row, refreshes the LinkedIn
  access token if it's within 60s of expiring, and POSTs the post body to
   `https://api.linkedin.com/rest/posts` (`Linkedin-Version: 202604`).
5. On success, marks the row `'published'` with the returned `post_urn`.
  On `401`, marks it `'failed'` with a "reconnect LinkedIn" message. On
   transient failure, pushes `scheduled_at` forward 5 minutes and resets to
   `'queued'`, capped at 3 attempts.

## Project layout

- `[app/](app)` — Next.js App Router pages and components.
  - `[app/app/schedule/](app/app/schedule)` — the scheduling UI.
  - `[app/app/content/](app/app/content)` — AI-driven content suggestions.
- `[lib/](lib)` — server-only data helpers and shared types.
- `[migrations/](migrations)` — InsForge SQL migrations.
- `[insforge/functions/scheduler-tick/](insforge/functions/scheduler-tick)` — Deno edge function.
- `[proxy.ts](proxy.ts)` — Next.js proxy that auto-refreshes InsForge sessions.

