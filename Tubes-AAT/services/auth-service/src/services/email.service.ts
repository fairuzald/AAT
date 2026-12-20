import { readFileSync } from 'fs';
import nodemailer from 'nodemailer';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATES_DIR = join(__dirname, '../templates');

export class EmailService {
  private transporter: nodemailer.Transporter;
  private templateCache: Map<string, string> = new Map();

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }

  private loadTemplate(templateName: string): string {
    if (this.templateCache.has(templateName))
      return this.templateCache.get(templateName)!;

    try {
      const templatePath = join(TEMPLATES_DIR, `${templateName}.html`);
      const template = readFileSync(templatePath, 'utf-8');
      this.templateCache.set(templateName, template);
      return template;
    } catch {
      throw new Error(`Template ${templateName} not found`);
    }
  }

  private renderTemplate(
    template: string,
    variables: Record<string, string>
  ): string {
    let rendered = template;
    for (const [key, value] of Object.entries(variables)) {
      rendered = rendered.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    return rendered;
  }

  private async sendEmail(
    to: string,
    subject: string,
    html: string
  ): Promise<boolean> {
    try {
      if (!env.SMTP_USER || !env.SMTP_PASS) {
        console.log(
          `[Email] Would send to ${to}: ${subject} (SMTP not configured)`
        );
        return true;
      }

      await this.transporter.sendMail({
        from: env.EMAIL_FROM,
        to,
        subject,
        html,
        text: html.replace(/<[^>]*>/g, ''),
      });
      console.log(`[Email] Sent to ${to}: ${subject}`);
      return true;
    } catch (error) {
      console.error(`[Email] Failed to send to ${to}:`, error);
      return false;
    }
  }

  async sendVerificationEmail(
    to: string,
    name: string,
    token: string
  ): Promise<boolean> {
    const verificationUrl = `${env.CORS_ORIGIN}/verify-email?token=${token}`;
    if (env.isDev)
      console.log(`[Email] Verification URL for ${to}: ${verificationUrl}`);

    try {
      const template = this.loadTemplate('verification');
      const html = this.renderTemplate(template, {
        name,
        verificationUrl,
        expiryHours: String(env.VERIFICATION_TOKEN_EXPIRY_HOURS),
      });
      return this.sendEmail(to, 'Verifikasi Email - Pelaporan Warga', html);
    } catch {
      const html = `<div style="font-family:Arial;max-width:600px;margin:0 auto;"><h1 style="color:#2563eb;">Pelaporan Warga</h1><h2>Halo ${name}!</h2><p>Verifikasi email Anda:</p><a href="${verificationUrl}" style="display:inline-block;background:#2563eb;color:white;padding:12px 30px;text-decoration:none;border-radius:5px;">Verifikasi Email</a></div>`;
      return this.sendEmail(to, 'Verifikasi Email - Pelaporan Warga', html);
    }
  }

  async sendPasswordResetEmail(
    to: string,
    name: string,
    token: string
  ): Promise<boolean> {
    const resetUrl = `${env.CORS_ORIGIN}/reset-password?token=${token}`;
    if (env.isDev) console.log(`[Email] Reset URL for ${to}: ${resetUrl}`);

    try {
      const template = this.loadTemplate('forgot');
      const html = this.renderTemplate(template, {
        name,
        resetUrl,
        expiryHours: String(env.PASSWORD_RESET_TOKEN_EXPIRY_HOURS),
      });
      return this.sendEmail(to, 'Reset Password - Pelaporan Warga', html);
    } catch {
      const html = `<div style="font-family:Arial;max-width:600px;margin:0 auto;"><h1 style="color:#dc2626;">Reset Password</h1><h2>Halo ${name}!</h2><p>Reset password Anda:</p><a href="${resetUrl}" style="display:inline-block;background:#dc2626;color:white;padding:12px 30px;text-decoration:none;border-radius:5px;">Reset Password</a></div>`;
      return this.sendEmail(to, 'Reset Password - Pelaporan Warga', html);
    }
  }
}

export const emailService = new EmailService();
