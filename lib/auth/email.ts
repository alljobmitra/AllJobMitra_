import nodemailer from "nodemailer";
import { Resend } from "resend";
import { getConfiguredEmailProvider } from "./providers";

export const emailIsConfigured = () => getConfiguredEmailProvider() !== null;

export async function sendEmail(options: { to: string; subject: string; text: string; html: string }) {
  const provider = getConfiguredEmailProvider();
  const from = process.env.EMAIL_FROM;
  if (!provider || !from) throw new Error("EMAIL_NOT_CONFIGURED");

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error("EMAIL_NOT_CONFIGURED");
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });
    if (result.error) throw new Error("EMAIL_SEND_FAILED");
    return { provider, providerId: result.data?.id };
  }

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!host || !port || !user || !password) throw new Error("EMAIL_NOT_CONFIGURED");
  const transporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: { user, pass: password },
  });
  const result = await transporter.sendMail({ from, ...options });
  if (result.accepted.length === 0) throw new Error("EMAIL_SEND_FAILED");
  return { provider };
}
