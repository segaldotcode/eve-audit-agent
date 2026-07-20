import { createClient } from "@/lib/supabase/server";

export interface AgentLogEntry {
  id: string;
  kind: "alert" | "daily_report";
  reason: string | null;
  summary: string | null;
  created_at: string;
}

export async function listRecentAgentEvents(limit = 20): Promise<AgentLogEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("eve_agent_log")
    .select("id, kind, reason, summary, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`listRecentAgentEvents failed: ${error.message}`);
  return data;
}
