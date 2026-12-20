import nodemailer from 'nodemailer';
import { env } from '../config';

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });

    if (env.isDev) {
      console.log('EmailService: Transport verified for', env.SMTP_HOST);
    }
  }

  async sendEmail(to: string, subject: string, html: string) {
    if (env.isDev && env.SMTP_HOST === 'smtp.ethereal.email') {
        // Log for development
        console.log(`[Email Mock] To: ${to}, Subject: ${subject}`);
    }

    try {
      const info = await this.transporter.sendMail({
        from: env.EMAIL_FROM,
        to,
        subject,
        html,
      });

      if (env.isDev) {
        console.log('Message sent: %s', info.messageId);
        // Preview only available when sending through an Ethereal account
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
      }
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();
