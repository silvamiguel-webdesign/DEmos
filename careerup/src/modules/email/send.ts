import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env, features } from "@/config/env";

type Message = { to: string; subject: string; text: string };
let transport: Transporter | undefined;

/** Devolve `false` se o email não seguiu. Nunca interrompe a ação que o pediu. */
export async function sendEmail(message: Message): Promise<boolean> {
  const { NODE_ENV, SMTP_URL, EMAIL_FROM } = env();
  if (!features.email()) {
    if (NODE_ENV === "production") {
      console.error("[email] SMTP_URL ou EMAIL_FROM em falta: email não enviado.");
      return false;
    }
    console.info(`\n[email] Para: ${message.to}\nAssunto: ${message.subject}\n\n${message.text}\n`);
    return true;
  }
  try {
    transport ??= nodemailer.createTransport(SMTP_URL);
    await transport.sendMail({ from: EMAIL_FROM, ...message });
    return true;
  } catch (error) {
    console.error("[email] Falha no envio:", error instanceof Error ? error.message : error);
    return false;
  }
}
