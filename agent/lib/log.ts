import { createClient } from "./supabase";

export async function logAgentEvent(row: {
  kind: "alert" | "daily_report";
  reason?: string;
  summary?: string;
  sessionId?: string;
}) {
  const { error } = await createClient()
    .from("eve_agent_log")
    .insert({ kind: row.kind, reason: row.reason, summary: row.summary, session_id: row.sessionId });
  if (error) throw new Error(`logAgentEvent failed: ${error.message}`);
}
