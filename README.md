# eve Audit Agent

## Why this exists

Most "AI assistant" projects are reactive: a chat box, a question, an answer. This one is not. It is St EVE, a proactive agent that watches the shared Supabase database in the background, decides on its own whether something looks wrong, and only speaks up when it has something worth saying.

It is built with [eve](https://eve.dev), Vercel's open source agent framework, where an agent is literally a folder: file names and their place in the tree define what the agent can do. Tools, skills, channels, schedules and evals all live on disk, versioned and reviewable like any other code.

It is also the deliberate next step toward a more ambitious personal project: a durable, tool-using agent is the prerequisite for building anything more advanced on top of the same primitives.

## Features

- Real-time trigger: an HTTP channel receives Supabase webhooks on every insert into `audit_logs` and `payments`
- Suspicious activity detection: repeated login attempts, unusual payment volume from a single account
- Payment anomaly interpretation: turns a failed or stuck payment into a plain-language explanation
- Human-in-the-loop alerting: the `send_alert` tool requires explicit human approval before anything is sent, the session pauses without burning compute while it waits
- Daily report: a scheduled run summarizes the previous day's activity and emails it out, with no manual trigger
- Evals: automated scenarios that verify the agent calls the right tools for known situations, run locally and in CI
- Dashboard: a small Next.js page lists every alert and daily report St EVE has sent, in English or French, light or dark

## Tech stack

- [eve](https://eve.dev) (Vercel agent framework)
- Next.js (App Router)
- Node.js / TypeScript
- Supabase (reads `audit_logs` and `payments` via webhooks)
- Vercel Functions + Vercel Workflows (durable sessions)
- Vercel AI Gateway (model-agnostic routing, `AI_GATEWAY_API_KEY` or Vercel OIDC)
- Resend (alert and report emails)
- Tailwind CSS + Shadcn UI
- next-themes (dark/light mode)
- cuelume (interaction sounds)
- pnpm

## Screenshots / Demo GIF

Coming soon: a trace from the Vercel Agent Runs dashboard, the approval prompt for a flagged alert, and the daily report email.

## How to reuse

1. Clone the repo and install dependencies: `pnpm install`. eve requires Node 24 or newer.
2. Add your Supabase credentials to `.env.local` (see `.env.example`), reusing the same project as the rest of the ecosystem.
3. Run `supabase/schema.sql` against that database to create `eve_agent_log`, the table the dashboard reads from.
4. Set `RESEND_API_KEY` and `ALERT_EMAIL_TO`, and generate a `SUPABASE_WEBHOOK_SECRET` (`openssl rand -hex 24`).
5. Run `eve link` to pull Vercel AI Gateway credentials (`VERCEL_OIDC_TOKEN`), or set `AI_GATEWAY_API_KEY` directly. Check what your plan actually has access to with `curl https://ai-gateway.vercel.sh/v1/credits`, a free tier can reject some models outright and rate-limit the rest.
6. Run `pnpm dev`, it boots the Next.js dashboard and the eve dev server together (`withEve()` in `next.config.ts`). The dashboard is at `/`, the agent's routes are under `/eve/v1/`.
7. On Supabase, add a Database Webhook on `audit_logs` and `payments` (insert, and update for `payments`) pointing at `/eve/v1/supabase-webhook` with an `x-webhook-secret` header matching `SUPABASE_WEBHOOK_SECRET`.
8. Deploy with `vercel deploy`; the daily report schedule becomes a Vercel Cron Job automatically.

## Architecture

- `agent/instructions.md` is St EVE's always-on system prompt: what it watches, when to load which skill, and the rule that it never alerts without a real tool call backing the numbers.
- `agent/tools/query_audit_logs.ts` and `agent/tools/query_payments.ts` are read-only Supabase queries, filterable by user, action/status, and a time window.
- `agent/tools/send_alert.ts` is gated with `approval: always()`, every alert pauses for a human decision before anything is sent. `agent/tools/send_daily_report.ts` has no gate, it is a routine summary, not an action with consequences.
- `agent/lib/email.ts` wraps Resend; `agent/lib/supabase.ts` is the shared read client, both reused by whichever tool needs them.
- `agent/skills/suspicious_activity.md` and `agent/skills/payment_anomaly.md` hold the actual detection thresholds (login attempt counts, payment volume, stuck transitions), loaded on demand instead of bloating every turn.
- `agent/channels/supabase-webhook.ts` is a custom HTTP channel that verifies a shared-secret header, then starts a session describing the row that changed.
- `agent/schedules/daily_report.ts` runs on a cron (07:00 UTC) in task mode: query both tables for the last 24 hours, summarize, call `send_daily_report`.
- `agent/tools/bash.ts`, `write_file.ts`, `web_fetch.ts`, `web_search.ts` and `agent.ts` each disable a built-in harness tool this agent has no reason to use, it only ever needs the two Supabase queries and the two email tools.
- `evals/` (sibling to `agent/`, not inside it) checks that a webhook-shaped event makes the agent query the real data and load the right skill before deciding, rather than trusting the row it was handed.
- `agent/lib/log.ts` writes to `eve_agent_log` (its own table, defined in `supabase/schema.sql`) whenever `send_alert` or `send_daily_report` actually sends an email. It is deliberately not the shared `audit_logs` table: writing there would re-trigger the webhook that drives St EVE and start a new session for every alert it sends.
- `app/page.tsx` is the dashboard: it reads `eve_agent_log` through `lib/eve-log.ts` and lists what St EVE has sent, with `lib/i18n/` (en/fr) and the same dark/light/sound setup as the rest of the ecosystem.
- `next.config.ts` wraps the Next.js config with `withEve()`, so the dashboard and the agent's HTTP routes deploy as one Vercel project and share one origin. Only `/eve/v1/**` is routed to the agent, which is why `supabase-webhook.ts` registers its route as `/eve/v1/supabase-webhook` rather than a bare `/webhook`, an unprefixed custom channel route would 404 in production even though it works when `eve dev` runs standalone.
