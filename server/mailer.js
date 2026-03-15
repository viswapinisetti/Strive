const nodemailer = require('nodemailer');

// ── Transporter ───────────────────────────────────────────────────────────────
// Reads SMTP config from environment variables.
// For Gmail, use an App Password (not your account password) and enable 2FA.
//
// Example server/.env settings:
//   EMAIL_HOST=smtp.gmail.com
//   EMAIL_PORT=587
//   EMAIL_USER=your-email@gmail.com
//   EMAIL_PASS=your-app-password
//   EMAIL_FROM="Strive App <your-email@gmail.com>"

let transporter = null;

function getTransporter() {
  if (!transporter) {
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return null; // Email not configured — fall back to console log
    }
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_PORT === '465', // true for port 465, false for 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

// ── sendPasswordResetEmail ─────────────────────────────────────────────────────
/**
 * Sends a password reset email containing a clickable link.
 * Falls back to console.log if EMAIL_* env vars are not set (dev mode).
 *
 * @param {string} to          - recipient email address
 * @param {string} token       - the raw reset token
 * @param {string} frontendUrl - base URL of the frontend (e.g. http://localhost:8080)
 * @returns {Promise<boolean>} - true if email was sent, false if fallback used
 */
async function sendPasswordResetEmail(to, token, frontendUrl) {
  const resetLink = `${frontendUrl}/reset-password?token=${token}`;
  const t = getTransporter();

  if (!t) {
    // Dev fallback: print to console
    console.log(`\n🔑 Password reset link for ${to}:`);
    console.log(`   ${resetLink}\n`);
    return false;
  }

  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  await t.sendMail({
    from,
    to,
    subject: 'Strive — Reset Your Password',
    text: `You requested a password reset for your Strive account.\n\nClick the link below to set a new password (expires in 1 hour):\n\n${resetLink}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 24px;">
        <h2 style="color: #6366f1;">Reset Your Password</h2>
        <p>You requested a password reset for your <strong>Strive</strong> account.</p>
        <p>Click the button below to set a new password. This link expires in <strong>1 hour</strong>.</p>
        <a href="${resetLink}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#6366f1;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Reset Password
        </a>
        <p style="color:#888;font-size:13px;">If you did not request this, you can safely ignore this email.</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
        <p style="color:#aaa;font-size:12px;">Strive — Your personal life operating system</p>
      </div>
    `,
  });

  return true;
}

module.exports = { sendPasswordResetEmail };
