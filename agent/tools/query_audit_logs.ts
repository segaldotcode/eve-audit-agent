import { defineTool } from "eve/tools";
import { z } from "zod";
import { createClient } from "../lib/supabase";

export default defineTool({
  description:
    "Read recent rows from the shared audit_logs table. Filter by user, action, or a time window. Read-only.",
  inputSchema: z.object({
    userId: z.string().uuid().optional().describe("Only rows for this user id."),
    action: z.string().optional().describe("Exact action match, e.g. LOGIN_ATTEMPT or PAYMENT_CREATED."),
    sinceMinutes: z
      .number()
      .int()
      .positive()
      .max(60 * 24 * 30)
      .default(60)
      .describe("Only rows created in the last N minutes. Defaults to 60."),
    limit: z.number().int().positive().max(500).default(100),
  }),
  async execute({ userId, action, sinceMinutes, limit }) {
    const supabase = createClient();
    const since = new Date(Date.now() - sinceMinutes * 60_000).toISOString();

    let query = supabase
      .from("audit_logs")
      .select("id, user_id, action, metadata, ip, created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (userId) query = query.eq("user_id", userId);
    if (action) query = query.eq("action", action);

    const { data, error } = await query;
    if (error) throw new Error(`query_audit_logs failed: ${error.message}`);

    return { count: data.length, sinceIso: since, rows: data };
  },
});
