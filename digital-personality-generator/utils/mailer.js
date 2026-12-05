// Sends mail through Brevo (preferred: works with a single verified sender, no domain needed)
// or falls back to Resend. Never throws; returns { ok, reason }.
const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

function senderEmail() { return (process.env.MAIL_FROM || process.env.BREVO_SENDER || '').trim(); }
function provider() {
  if (process.env.BREVO_API_KEY && senderEmail()) return 'brevo';
  if (process.env.RESEND_API_KEY) return 'resend';
  return null;
}
function mailConfigured() { return !!provider(); }

async function sendMail({ to, subject, html, text }) {
  const p = provider();
  if (!p) return { ok: false, reason: 'not_configured' };
  try {
    if (p === 'brevo') {
      const r = await fetch(BREVO_URL, {
        method: 'POST',
        headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          sender: { name: process.env.MAIL_FROM_NAME || 'PersonaIQ', email: senderEmail() },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text || undefined,
        }),
      });
      if (!r.ok) {
        const body = await r.text().catch(() => '');
        console.error('Brevo send failed:', r.status, body.slice(0, 200));
        return { ok: false, reason: 'provider_error' };
      }
      return { ok: true };
    }
    const { Resend } = require('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    const out = await resend.emails.send({ from: 'PersonaIQ <onboarding@resend.dev>', to, subject, html, text });
    if (out && out.error) { console.error('Resend send failed:', out.error.message || out.error); return { ok: false, reason: 'provider_error' }; }
    return { ok: true };
  } catch (e) {
    console.error('Mail error:', e.message);
    return { ok: false, reason: 'provider_error' };
  }
}

function codeEmail(code, title, intro) {
  return `<div style="max-width:480px;margin:24px auto;background:#fff;border-radius:16px;overflow:hidden;font-family:Arial,sans-serif;border:1px solid #eee;">
    <div style="background:linear-gradient(135deg,#1a1a2e,#2d2b55);padding:28px;text-align:center;"><h1 style="color:#fff;font-size:21px;margin:0;">${title}</h1><p style="color:#a5b4fc;font-size:13px;margin:8px 0 0;">PersonaIQ</p></div>
    <div style="padding:28px;"><p style="color:#333;font-size:15px;margin:0 0 14px;">${intro}</p>
    <div style="background:#f8f8fc;border:2px dashed #8B5CF6;border-radius:12px;padding:18px;text-align:center;"><span style="font-size:2.4rem;font-weight:800;letter-spacing:.3em;color:#8B5CF6;">${code}</span></div>
    <p style="color:#888;font-size:13px;margin:16px 0 0;">This code expires in <strong>15 minutes</strong>. If you did not ask for it, you can ignore this email.</p></div></div>`;
}

module.exports = { sendMail, mailConfigured, codeEmail };
