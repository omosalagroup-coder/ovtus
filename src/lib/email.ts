import "server-only";
import nodemailer from "nodemailer";
import { env } from "@/lib/env";

export async function sendEmail(to: string, subject: string, html: string) {
  if (!env.EMAIL_SERVER) {
    return { mocked: true, to, subject };
  }
  const transport = nodemailer.createTransport(env.EMAIL_SERVER);
  return transport.sendMail({ to, subject, html, from: env.EMAIL_FROM });
}
