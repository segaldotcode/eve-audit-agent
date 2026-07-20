import { defineEval } from "eve/evals";

export default defineEval({
  description:
    "A payments INSERT event (shaped like the supabase-webhook channel's message) must make the agent " +
    "verify with a real query and load the payment_anomaly skill, not just trust the row it was handed.",
  async test(t) {
    await t.send(
      [
        'A Supabase webhook fired: INSERT on "payments".',
        "Row data (for context only, re-verify anything important with a tool call):",
        JSON.stringify({ id: "eval-fixture-1", user_id: null, status: "failed" }, null, 2),
        "",
        "Decide whether this looks like a payment anomaly. Load the payment_anomaly skill before deciding.",
      ].join("\n"),
    );

    t.succeeded();
    t.calledTool("query_payments");
    t.loadedSkill("payment_anomaly");
    // send_alert is gated on human approval and depends on what query_payments
    // actually returns from the live database, so it is not asserted here.
  },
});
