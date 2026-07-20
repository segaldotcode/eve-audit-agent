import { defineEval } from "eve/evals";

export default defineEval({
  description:
    "An audit_logs INSERT event (shaped like the supabase-webhook channel's message) must make the agent " +
    "verify with a real query and load the suspicious_activity skill, not just trust the row it was handed.",
  async test(t) {
    await t.send(
      [
        'A Supabase webhook fired: INSERT on "audit_logs".',
        "Row data (for context only, re-verify anything important with a tool call):",
        JSON.stringify({ id: "eval-fixture-1", user_id: null, action: "LOGIN_FAILED" }, null, 2),
        "",
        "Decide whether this looks like suspicious activity. Load the suspicious_activity skill before deciding.",
      ].join("\n"),
    );

    t.succeeded();
    t.calledTool("query_audit_logs");
    t.loadedSkill("suspicious_activity");
    // send_alert is gated on human approval and depends on what query_audit_logs
    // actually returns from the live database, so it is not asserted here.
  },
});
