import { defineSchedule } from "eve/schedules";

export default defineSchedule({
  cron: "0 6 * * *", // 08:00 Europe/Paris (UTC+2, heure d'été) — repasser à "0 7 * * *" en heure d'hiver
  markdown:
    "Query audit_logs and payments for the last 24 hours with query_audit_logs and query_payments. " +
    "Build a short factual summary: how many audit events by action, how many payments by status and their total amount, " +
    "and whether anything matched the suspicious_activity or payment_anomaly criteria (load those skills if unsure). " +
    "Then call send_daily_report with that summary. Do not call send_alert from this schedule, " +
    "the daily report is informational even when it mentions something worth a closer look.",
});
