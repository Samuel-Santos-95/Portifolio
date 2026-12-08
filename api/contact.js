// Vercel serverless function: receives the contact form and emails it via Resend.
// Required env vars (set in Vercel project settings):
//   RESEND_API_KEY   - API key from resend.com
//   CONTACT_TO_EMAIL - where messages should arrive
// Optional:
//   CONTACT_FROM     - verified sender, e.g. "Portfolio <contact@yourdomain.com>"
//                      defaults to Resend's test sender (only delivers to the Resend account owner)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body || "{}");
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = readBody(req);
  if (!body) {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  // Honeypot: real visitors leave this empty. Pretend success for bots.
  if (body.website) {
    return res.status(200).json({ ok: true });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: "Invalid name" });
  }
  if (!EMAIL_RE.test(email) || email.length > 150) {
    return res.status(400).json({ error: "Invalid email" });
  }
  if (message.length < 10 || message.length > 2000) {
    return res.status(400).json({ error: "Invalid message" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return res.status(500).json({ error: "Server not configured" });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: `Portfolio contact from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
    });

    if (!response.ok) {
      console.error("Resend error", response.status, await response.text());
      return res.status(502).json({ error: "Email provider error" });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Send failed", err);
    return res.status(500).json({ error: "Send failed" });
  }
}
