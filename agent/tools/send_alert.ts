import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";
import { sendEmail } from "../lib/email";
import { logAgentEvent } from "../lib/log";

export default defineTool({
  description:
    "Send an alert email for suspected suspicious activity or a payment anomaly. Always requires human approval before it sends anything.",
  inputSchema: z.object({
    reason: z
      .string()
      .min(1)
      .describe("A specific, human-readable explanation of what was detected and why it looks anomalous."),
    userId: z.string().uuid().optional().describe("The user id involved, if any."),
  }),
  approval: always(),
  async execute({ reason, userId }, ctx) {
    const subject = "St EVE alert: possible anomaly detected";
    const text = [
      "St EVE flagged an anomaly and this alert was approved for sending.",
      "",
      `Reason: ${reason}`,
      userId ? `User id: ${userId}` : null,
      "",
      "This is an automated message from the eve Audit Agent.",
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    const result = await sendEmail({ subject, text });
    await logAgentEvent({ kind: "alert", reason, sessionId: ctx.session.id });
    return result;
  },
});
