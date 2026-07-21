import { defineChannel, POST } from "eve/channels";
import { verifyHttpBasic } from "eve/channels/auth";

interface SupabaseWebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  schema: string;
  record: Record<string, unknown> | null;
  old_record: Record<string, unknown> | null;
}

function describeEvent(payload: SupabaseWebhookPayload): string {
  const { type, table, record } = payload;
  return [
    `A Supabase webhook fired: ${type} on "${table}".`,
    "Row data (for context only, re-verify anything important with a tool call):",
    JSON.stringify(record, null, 2),
    "",
    table === "audit_logs"
      ? "Decide whether this looks like suspicious activity. Load the suspicious_activity skill before deciding."
      : table === "payments"
        ? "Decide whether this looks like a payment anomaly. Load the payment_anomaly skill before deciding."
        : "Decide whether this event needs attention.",
  ].join("\n");
}

export default defineChannel({
  routes: [
    POST("/eve/v1/supabase-webhook", async (req, { send }) => {
      const configuredSecret = process.env.SUPABASE_WEBHOOK_SECRET;
      if (configuredSecret && req.headers.get("x-webhook-secret") !== configuredSecret) {
        return new Response("Unauthorized", { status: 401 });
      }

      const payload = (await req.json()) as SupabaseWebhookPayload;
      const recordId = payload.record?.id ?? crypto.randomUUID();

      const session = await send(describeEvent(payload), {
        auth: {
          authenticator: "supabase-webhook",
          principalType: "service",
          principalId: "supabase",
          attributes: { table: payload.table, type: payload.type },
        },
        continuationToken: `${payload.table}:${recordId}:${Date.now()}`,
      });

      return Response.json({ sessionId: session.id });
    }),

    // Approve or deny a pending send_alert. Sessions started by this channel
    // live under its own continuation-token namespace, so the built-in eve
    // channel's session route (agent/channels/eve.ts) cannot resume them,
    // this route is the only way to answer that approval.
    POST("/eve/v1/supabase-webhook/respond", async (req, { send }) => {
      const result = verifyHttpBasic(req.headers.get("authorization"), {
        username: process.env.ROUTE_AUTH_BASIC_USERNAME!,
        password: process.env.ROUTE_AUTH_BASIC_PASSWORD!,
      });
      if (!result.ok) {
        return new Response("Unauthorized", {
          status: 401,
          headers: { "www-authenticate": 'Basic realm="st-eve"' },
        });
      }

      const { continuationToken, message } = (await req.json()) as {
        continuationToken: string;
        message: string;
      };

      const session = await send(message, { auth: result.sessionAuth, continuationToken });
      return Response.json({ sessionId: session.id });
    }),
  ],
});
