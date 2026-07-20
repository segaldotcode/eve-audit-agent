import { Resend } from "resend";

export async function sendEmail({ subject, text }: { subject: string; text: string }) {
  const resend = new Resend(process.env.RESEND_API_KEY!);
  const to = process.env.ALERT_EMAIL_TO!;
  const from = process.env.ALERT_EMAIL_FROM ?? "St EVE <onboarding@resend.dev>";

  const { data, error } = await resend.emails.send({ from, to, subject, text });
  if (error) throw new Error(`Resend send failed: ${error.message}`);

  return { emailId: data?.id ?? null, to, subject };
}
