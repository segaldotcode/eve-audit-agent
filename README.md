# eve Audit Agent

## Why this exists

Most "AI assistant" projects are reactive: a chat box, a question, an answer. This one is not. It is a proactive agent that watches the shared Supabase database in the background, decides on its own whether something looks wrong, and only speaks up when it has something worth saying.

It is built with [eve](https://eve.dev), Vercel's open source agent framework, where an agent is literally a folder: file names and their place in the tree define what the agent can do. Tools, skills, channels, schedules and evals all live on disk, versioned and reviewable like any other code.

It is also the deliberate next step toward a more ambitious personal project: a durable, tool-using agent is the prerequisite for building anything more advanced on top of the same primitives.

## Features

- Real-time trigger: an HTTP channel receives Supabase webhooks on every insert into `audit_logs` and `payments`
- Suspicious activity detection: repeated login attempts, unusual payment volume from a single account
- Payment anomaly interpretation: turns a failed or stuck payment into a plain-language explanation
- Human-in-the-loop alerting: the `send_alert` tool requires explicit human approval before anything is sent, the session pauses without burning compute while it waits
- Daily report: a scheduled run summarizes the previous day's activity and emails it out, with no manual trigger
- Evals: automated scenarios that verify the agent calls the right tools for known situations, run locally and in CI

## Tech stack

- [eve](https://eve.dev) (Vercel agent framework)
- Next.js (App Router)
- Node.js / TypeScript
- Supabase (reads `audit_logs` and `payments` via webhooks)
- Vercel Functions + Vercel Workflows (durable sessions)
- Vercel AI Gateway (Claude, routed through OIDC, no key management)
- Resend (alert and report emails)
- Tailwind CSS + Shadcn UI
- next-themes (dark/light mode)
- cuelume (interaction sounds)
- pnpm

## Screenshots / Demo GIF

Coming soon.

## How to reuse

Coming soon.

## Architecture

Coming soon.
