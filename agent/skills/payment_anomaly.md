---
description: Use when a payments row looks like a failure, a stall, or an unusual volume from one account, and you need to interpret it before deciding whether to alert.
---

# Interpreting payment anomalies

Call `query_payments` before deciding anything, and cross-reference `query_audit_logs` for the same `user_id` when the cause is not obvious from the payment row alone.

## A payment failed

- Read `failure_reason`. If it is present, that is usually enough to explain what happened, most failures are routine (card declined, insufficient funds, a timeout at the provider).
- Only treat a failure as anomalous when it is part of a pattern, not a single failure. A single `failed` payment is normal business, not an incident.

## A payment is stuck

- A payment in `processing` for longer than 30 minutes without moving to `success`, `failed`, or `refunded` is worth flagging. Query `payments` for that specific row's `updated_at` age.

## Unusual volume from one account

- Query the last 60 minutes of `payments` for the `user_id` involved.
- More than 5 payments created by the same account in an hour is unusual for normal purchasing behavior and worth a closer look, especially if several are `failed`.

## What is not anomalous

- A single failed or refunded payment with a clear `failure_reason` or `refund_reason`.
- Normal status progression (`pending` -> `processing` -> `success`) within a short window.
- Any pattern you cannot confirm with an actual `query_payments` call. Do not alert on a hunch.

## When the criteria are met

Call `send_alert` with a `reason` that states what you found and why it is unusual, for example: "3 payments totaling 450 USD created by user_id 9c1b... in the last 20 minutes, 2 of them failed." That is specific enough for a human to approve or reject without re-running the query themselves.
