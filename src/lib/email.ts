import nodemailer from "nodemailer";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export function createEmailTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
  });
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: SendEmailOptions): Promise<{ messageId?: string }> {
  const from =
    process.env.EMAIL_FROM || "StudySphere <noreply@studysphere.local>";
  const transporter = createEmailTransporter();

  // Note: Passwords and tokens are never logged
  const info = await transporter.sendMail({
    from,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
  });

  return { messageId: info.messageId };
}

export function generateVerificationEmail({
  name,
  url,
}: {
  name?: string;
  url: string;
}): { html: string; text: string } {
  const recipientName = name ? name.trim() : "Learner";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify your StudySphere Email</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #0E0E10;
      color: #F5F5F7;
      margin: 0;
      padding: 24px;
    }
    .container {
      max-width: 560px;
      margin: 0 auto;
      background-color: #17171A;
      border: 1px solid #2A2A31;
      border-radius: 16px;
      overflow: hidden;
    }
    .header {
      padding: 32px 32px 16px;
      text-align: center;
      border-bottom: 1px solid #2A2A31;
    }
    .logo {
      font-size: 24px;
      font-weight: 800;
      color: #F5F5F7;
      letter-spacing: -0.5px;
    }
    .logo span {
      color: #F55B29;
    }
    .content {
      padding: 32px;
      line-height: 1.6;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      margin-top: 0;
      color: #F5F5F7;
    }
    p {
      color: #A1A1AA;
      font-size: 15px;
      margin: 16px 0;
    }
    .btn-container {
      text-align: center;
      margin: 32px 0;
    }
    .btn {
      display: inline-block;
      background-color: #F55B29;
      color: #111111 !important;
      text-decoration: none;
      font-weight: 700;
      font-size: 15px;
      padding: 14px 28px;
      border-radius: 12px;
      box-shadow: 0 4px 14px rgba(245, 91, 41, 0.35);
    }
    .fallback-url {
      word-break: break-all;
      color: #F55B29;
      font-size: 13px;
    }
    .footer {
      padding: 20px 32px;
      background-color: #121214;
      border-top: 1px solid #2A2A31;
      text-align: center;
      font-size: 12px;
      color: #71717A;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">Study<span>Sphere</span></div>
    </div>
    <div class="content">
      <h1>Verify your email address</h1>
      <p>Hi ${recipientName},</p>
      <p>Welcome to StudySphere! You're one step away from connecting with student partners learning the same skills at your level.</p>
      <p>Please click the button below to verify your email and activate your account:</p>
      <div class="btn-container">
        <a href="${url}" class="btn" target="_blank" rel="noopener noreferrer">Verify Email Address</a>
      </div>
      <p>Or paste this link into your browser:</p>
      <p class="fallback-url"><a href="${url}" style="color: #F55B29;">${url}</a></p>
      <p style="margin-top: 24px; font-size: 13px;">If you didn't create a StudySphere account, you can safely ignore this email.</p>
    </div>
    <div class="footer">
      © 2026 StudySphere · Group 12A · College Study Partner Platform (18+)
    </div>
  </div>
</body>
</html>
  `.trim();

  const text = `
Welcome to StudySphere!

Hi ${recipientName},

Please verify your email address to activate your account by visiting the link below:

${url}

If you did not create a StudySphere account, you can safely ignore this email.

© 2026 StudySphere · Group 12A
  `.trim();

  return { html, text };
}
