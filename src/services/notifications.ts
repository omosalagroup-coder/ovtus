import "server-only";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function sendNotification(input: {
  userId?: string;
  email?: string;
  channel: "email" | "sms" | "push";
  title: string;
  body: string;
}) {
  const record = await prisma.notification.create({
    data: { userId: input.userId, channel: input.channel, title: input.title, body: input.body }
  });
  if (input.channel === "email" && input.email) {
    await sendEmail(input.email, input.title, `<p>${input.body}</p>`);
  }
  if (input.channel === "sms") {
    return { record, provider: "mock-sms", delivered: true };
  }
  if (input.channel === "push") {
    return { record, provider: "mock-push", delivered: true };
  }
  return { record, provider: input.channel, delivered: true };
}
