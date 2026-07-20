---
description: Use when a new audit_logs row looks like it could be suspicious activity, especially repeated login attempts or an unusual burst of actions from one account.
---

# Detecting suspicious activity in audit_logs

Call `query_audit_logs` before deciding anything. Never judge suspicion from the single event you were notified about, always look at the surrounding window.

## Repeated login attempts

- Query the last 15 minutes for the `user_id` from the triggering event, filtered to `action` values like `LOGIN_ATTEMPT` or `LOGIN_FAILED`.
- 5 or more attempts in that window from the same account is suspicious. Note the exact count and the time span in your reasoning.
- If the attempts come from more than one distinct `ip`, treat it as more severe (possible credential stuffing rather than a user who forgot their password).

## Burst of actions from one account

- Query the last 10 minutes for the same `user_id` across all actions.
- More than 20 actions in that window from one account is unusual for a system with normal human-paced usage. Compare against what a typical session looks like: a handful of actions, not dozens in minutes.

## What is not suspicious

- A single failed login followed by a success.
- A handful of actions spread over an hour or more.
- Any pattern you cannot confirm with an actual `query_audit_logs` call. Do not alert on a hunch.

## When the criteria are met

Call `send_alert` with a `reason` that states the count, the time window, and the account, for example: "12 LOGIN_FAILED attempts for user_id 3f2a... in the last 4 minutes, from 3 different IPs." That is specific enough for a human to approve or reject without re-running the query themselves.
