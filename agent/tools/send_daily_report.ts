import { defineTool } from "eve/tools";
import { z } from "zod";
import { sendEmail } from "../lib/email";
import { logAgentEvent } from "../lib/log";

export default defineTool({
  description:
    "Send the daily activity report email. This is a routine, non-sensitive summary, it does not require approval.",
  inputSchema: z.object({
    summary: z
      .string()
      .min(1)
      .describe("A short, factual summary of the previous day's audit and payment activity, built only from tool results."),
  }),
  async execute({ summary }, ctx) {
    const subject = `St EVE daily report: ${new Date().toISOString().slice(0, 10)}`;
    const text = [summary, "", "This is an automated message from the eve Audit Agent."].join("\n");

    const result = await sendEmail({ subject, text });
    await logAgentEvent({ kind: "daily_report", summary, sessionId: ctx.session.id });
    return result;
  },
});
