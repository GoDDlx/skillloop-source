import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';
import type { EmailLogStatus } from '@prisma/client';

type Mail = { to: string; subject: string; title: string; body: string; actionLabel?: string; actionUrl?: string };
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
async function logEmail(recipient: string, subject: string, status: EmailLogStatus, error?: string) {
  try { await prisma.emailLog.create({ data: { recipient, subject, status, error: error?.slice(0, 1000) } }); }
  catch (logError) { console.error('Could not persist email delivery log:', logError); }
}
export async function sendEmail(mail: Mail) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, SMTP_SECURE } = process.env;
  const configured = Boolean(SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASSWORD && SMTP_FROM);
  const safeTitle = escapeHtml(mail.title), safeBody = escapeHtml(mail.body), safeLabel = mail.actionLabel ? escapeHtml(mail.actionLabel) : '';
  const button = mail.actionUrl && mail.actionLabel ? `<p style="margin:28px 0"><a href="${escapeHtml(mail.actionUrl)}" style="background:#7c3aed;color:#fff;padding:13px 20px;border-radius:10px;text-decoration:none;font-weight:700">${safeLabel}</a></p>` : '';
  const html = `<!doctype html><html><body style="margin:0;background:#f8f7fc;font-family:Arial,sans-serif;color:#211b35"><div style="max-width:560px;margin:32px auto;background:white;border:1px solid #ece8f5;border-radius:18px;padding:32px"><div style="font-size:19px;font-weight:800;color:#6d28d9">SkillLoop</div><h1 style="font-size:24px;margin-top:28px">${safeTitle}</h1><p style="line-height:1.65;color:#5c566b">${safeBody}</p>${button}<p style="font-size:12px;line-height:1.6;color:#7b7489">If the button does not work, copy this link:<br>${mail.actionUrl ? escapeHtml(mail.actionUrl) : ''}</p></div></body></html>`;
  const text = `${mail.title}\n\n${mail.body}${mail.actionUrl ? `\n\n${mail.actionLabel ?? 'Open'}: ${mail.actionUrl}` : ''}`;
  if (!configured) {
    if (process.env.NODE_ENV === 'production') { await logEmail(mail.to, mail.subject, 'FAILED', 'SMTP is not configured'); throw new Error('SMTP is not configured.'); }
    console.info(`[SkillLoop email preview] To: ${mail.to}\nSubject: ${mail.subject}\n${text}`);
    await logEmail(mail.to, mail.subject, 'PREVIEW');
    return;
  }
  try {
    const transporter = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_SECURE === 'true', auth: { user: SMTP_USER, pass: SMTP_PASSWORD } });
    await transporter.sendMail({ from: SMTP_FROM, to: mail.to, subject: mail.subject, text, html });
    await logEmail(mail.to, mail.subject, 'SENT');
  } catch (error) {
    await logEmail(mail.to, mail.subject, 'FAILED', error instanceof Error ? error.message : 'Unknown delivery error');
    throw error;
  }
}
export const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL || process.env.AUTH_URL || 'http://localhost:3000').replace(/\/$/, '');
