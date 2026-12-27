import "server-only";
import { sendEmail } from "./send";

type Recipient = { name: string; email: string };

export const sendVerificationEmail = (to: Recipient, link: string) =>
  sendEmail({
    to: to.email,
    subject: "Confirma o teu email",
    text: `Olá, ${to.name}.

Confirma o teu email para concluir o registo na CareerUp:
${link}

A ligação é válida durante 48 horas. Se não criaste esta conta, ignora este email.

CareerUp`,
  });

export const sendPasswordResetEmail = (to: Recipient, link: string) =>
  sendEmail({
    to: to.email,
    subject: "Definir nova palavra-passe",
    text: `Olá, ${to.name}.

Recebemos um pedido para definir uma nova palavra-passe:
${link}

A ligação é válida durante 1 hora e só pode ser usada uma vez. Se não fizeste este pedido, ignora este email: a tua palavra-passe continua a mesma.

CareerUp`,
  });
