import nodemailer from 'nodemailer';
import { env } from '../config/env';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter;

  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.warn('⚠️  SMTP not configured — emails will be logged to console');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT || 587,
    secure: (env.SMTP_PORT || 587) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  return transporter;
}

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const transport = getTransporter();
  const from = env.EMAIL_FROM || env.SMTP_USER || 'noreply@moviehub.com';

  if (!transport) {
    console.log(`[Email] Would send to: ${to}`);
    console.log(`[Email] Subject: ${subject}`);
    console.log(`[Email] Body: ${html}`);
    return;
  }

  await transport.sendMail({ from, to, subject, html });
}

export async function sendVerificationEmail(to: string, code: string): Promise<void> {
  const subject = 'Verify your MovieHub email';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0B0E14; color: #F5F3EE; padding: 40px 20px; }
        .container { max-width: 480px; margin: 0 auto; text-align: center; }
        .code { font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #E8B34D; background: #131722; padding: 20px 40px; border-radius: 12px; display: inline-block; margin: 24px 0; }
        .text { color: #8B92A5; font-size: 14px; line-height: 1.6; }
        .footer { color: #5C6272; font-size: 12px; margin-top: 40px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1 style="color: #E8B34D; font-size: 24px;">MovieHub</h1>
        <p class="text">Use the code below to verify your email address:</p>
        <div class="code">${code}</div>
        <p class="text">This code expires in <strong>15 minutes</strong>.</p>
        <p class="text">If you didn't create an account, you can safely ignore this email.</p>
        <p class="footer">MovieHub — Movie Discovery & Watch Parties</p>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;
  const subject = 'Reset your MovieHub password';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0B0E14; color: #F5F3EE; padding: 40px 20px; }
        .container { max-width: 480px; margin: 0 auto; text-align: center; }
        .btn { display: inline-block; background: #E8B34D; color: #0B0E14; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 14px; margin: 24px 0; }
        .text { color: #8B92A5; font-size: 14px; line-height: 1.6; }
        .link { color: #E8B34D; word-break: break-all; }
        .footer { color: #5C6272; font-size: 12px; margin-top: 40px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1 style="color: #E8B34D; font-size: 24px;">MovieHub</h1>
        <p class="text">You requested a password reset. Click the button below to set a new password:</p>
        <a href="${resetUrl}" class="btn">Reset Password</a>
        <p class="text">This link expires in <strong>30 minutes</strong>.</p>
        <p class="text">If you didn't request this, you can safely ignore this email.</p>
        <p class="footer">MovieHub — Movie Discovery & Watch Parties</p>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}
