/* ============================================================
   POST /api/contact  (Next.js route handler)

   Backs the contact form in the Contact section. The page also
   shows the address with a copy button, so a visitor who would
   rather use their own mail client never has to touch the form.

   Protections, cheapest check first so abuse costs the least:
     1. method + payload size
     2. token-bucket rate limit per IP
     3. honeypot field
     4. field validation
     5. SMTP send (the only expensive step)
============================================================ */

import nodemailer from "nodemailer";
import { take, clientIp } from "@/lib/ratelimit.js";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 20 * 1024;

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fail(error, status, extra) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...(extra || {}) } });
}

export async function POST(request) {
  // 1 - payload size
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return fail("Payload too large.", 413);

  // 2 - rate limit: burst of 8, refilling to 8 per 15 minutes.
  const gate = take(clientIp(request.headers), 8, 8 / 900);
  if (!gate.allowed) {
    return fail("Too many messages. Try again shortly.", 429, { "Retry-After": String(gate.retryAfter) });
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return fail("Payload too large.", 413);
    body = JSON.parse(raw || "{}");
  } catch {
    return fail("Invalid request body.", 400);
  }
  const { name, email, message, website } = body || {};

  // 3 - honeypot: a hidden field only a bot fills in. Answer 200 so
  // the bot records success and does not retry with a new strategy.
  if (website) return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });

  // 4 - validation
  if (!name || !email || !message) return fail("Name, email and message are required.", 400);
  if (typeof name !== "string" || name.length > 120) return fail("Invalid name.", 400);
  if (typeof email !== "string" || email.length > 200 || !EMAIL_RE.test(email)) {
    return fail("Invalid email address.", 400);
  }
  if (typeof message !== "string" || message.length < 5 || message.length > 4000) {
    return fail("Message must be 5–4000 characters.", 400);
  }

  const required = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "CONTACT_TO"];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error("contact: missing env: " + missing.join(", "));
    return fail("Mail transport is not configured.", 503);
  }

  // 5 - SMTP send (the only expensive step)
  try {
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_TO,
      replyTo: email,
      subject: `New portfolio message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html:
        `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>` +
        `<p><strong>Message:</strong></p>` +
        `<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`
    });

    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("contact:", err.message);
    return fail("Could not send your message. Please email me directly.", 500);
  }
}
