import nodemailer from 'nodemailer';
import { AppError } from '../utils/AppError.js';

const hasSmtp = (env) => Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD);
// Only on a developer's own computer: emails appear in the terminal while no mail server is set.
const usesConsole = (env) => env.NODE_ENV === 'development' && !env.VERCEL;

export function requireMail(env) {
  if (!hasSmtp(env) && !usesConsole(env)) {
    throw new AppError(503, 'Der E-Mail-Versand ist nicht eingerichtet. Wenden Sie sich an die Administration.');
  }
}

export async function sendMail(env, { to, subject, text }) {
  requireMail(env);
  if (!hasSmtp(env)) {
    console.log(`\n--- E-Mail (nicht verschickt, SMTP fehlt) ---\nAn: ${to}\nBetreff: ${subject}\n\n${text}\n---\n`);
    return;
  }
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  await transport.sendMail({ from: env.MAIL_FROM || env.SMTP_USER, to, subject, text });
}
