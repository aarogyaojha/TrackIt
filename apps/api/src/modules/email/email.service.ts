import { HttpStatus, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { render, toPlainText } from '@react-email/render';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import * as React from 'react';
import { Resend } from 'resend';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import { ErrorCode, ErrorMessages } from '../../constants';

const SMTP_CONNECTION_TIMEOUT_MS = 10_000;
const SMTP_GREETING_TIMEOUT_MS = 10_000;
const SMTP_SOCKET_TIMEOUT_MS = 15_000;

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend | null = null;
  private readonly transporter: Transporter | null = null;

  constructor(private readonly configService: AppConfigService) {
    if (this.configService.emailProvider === 'smtp') {
      if (
        this.configService.smtpUser &&
        this.configService.smtpPass &&
        this.configService.emailFrom
      ) {
        this.transporter = nodemailer.createTransport({
          host: this.configService.smtpHost,
          port: this.configService.smtpPort,
          secure: this.configService.smtpSecure,
          auth: {
            user: this.configService.smtpUser,
            pass: this.configService.smtpPass,
          },
          connectionTimeout: SMTP_CONNECTION_TIMEOUT_MS,
          greetingTimeout: SMTP_GREETING_TIMEOUT_MS,
          socketTimeout: SMTP_SOCKET_TIMEOUT_MS,
        });
      }
    } else if (this.configService.resendApiKey) {
      this.resend = new Resend(this.configService.resendApiKey);
    }
  }

  async onModuleInit(): Promise<void> {
    if (this.configService.emailProvider !== 'smtp' || !this.transporter) {
      return;
    }

    try {
      await this.transporter.verify();
      this.logger.log(
        `SMTP transport verified (${this.configService.smtpHost}:${this.configService.smtpPort})`,
      );
    } catch (error) {
      this.logger.warn(
        `SMTP transport verification failed: ${this.formatSmtpErrorReason(error)}`,
      );
    }
  }

  private redactSecret(message: string): string {
    const secret = this.configService.smtpPass;
    if (!secret) {
      return message;
    }
    return message.split(secret).join('[REDACTED]');
  }

  private formatSmtpErrorReason(error: unknown): string {
    const err = error as { code?: string; responseCode?: number; message?: string };
    const rawMessage = this.redactSecret(err?.message || String(error));
    const upper = rawMessage.toUpperCase();

    if (
      err?.responseCode === 535 ||
      err?.code === 'EAUTH' ||
      rawMessage.includes('535') ||
      rawMessage.includes('534-5.7.9')
    ) {
      return 'SMTP authentication failed (check SMTP_USER and Gmail App Password)';
    }

    if (
      rawMessage.includes('550-5.4.5') ||
      rawMessage.includes('550 5.4.5') ||
      upper.includes('DAILY USER SENDING LIMIT')
    ) {
      return 'SMTP daily sending quota exceeded';
    }

    if (
      err?.code === 'ETIMEDOUT' ||
      upper.includes('TIMEOUT') ||
      upper.includes('TIMED OUT')
    ) {
      return 'SMTP connection timed out';
    }

    if (
      err?.code === 'ECONNREFUSED' ||
      err?.code === 'ESOCKET' ||
      upper.includes('WRONG VERSION NUMBER') ||
      upper.includes('SSL ROUTINES') ||
      upper.includes('GREETING NEVER RECEIVED')
    ) {
      return 'SMTP connection or TLS handshake failed (check SMTP_HOST, SMTP_PORT, and SMTP_SECURE)';
    }

    return rawMessage;
  }

  private resolveFromAddress(): string {
    return (
      this.configService.emailFrom ||
      `${this.configService.emailFromName} <${this.configService.emailFromAddress}>`
    );
  }

  async send(
    to: string,
    subject: string,
    template: React.JSX.Element | React.ReactElement,
  ): Promise<void> {
    try {
      const html = await render(template);
      const text = toPlainText(html);
      const from = this.resolveFromAddress();
      const replyTo = this.configService.emailReplyTo;

      if (this.configService.emailProvider === 'smtp') {
        if (
          !this.transporter ||
          !this.configService.smtpUser ||
          !this.configService.smtpPass ||
          !this.configService.emailFrom
        ) {
          this.logger.error('SMTP email configuration is incomplete');
          throw new AppException(
            HttpStatus.INTERNAL_SERVER_ERROR,
            ErrorCode.EMAIL_SEND_FAILED,
            ErrorMessages[ErrorCode.EMAIL_SEND_FAILED],
          );
        }

        await this.transporter.sendMail({
          from,
          to,
          subject,
          html,
          text,
          ...(replyTo ? { replyTo } : {}),
        });
        return;
      }

      if (!this.resend || !this.configService.resendApiKey) {
        this.logger.error('Resend API key is not configured');
        throw new AppException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          ErrorCode.EMAIL_SEND_FAILED,
          ErrorMessages[ErrorCode.EMAIL_SEND_FAILED],
        );
      }

      const response = await this.resend.emails.send({
        from,
        to,
        subject,
        html,
        text,
        ...(replyTo ? { replyTo } : {}),
      });

      if (response.error) {
        this.logger.error(
          `Failed to send email to ${to}: ${response.error.message}`,
          response.error,
        );
        throw new AppException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          ErrorCode.EMAIL_SEND_FAILED,
          ErrorMessages[ErrorCode.EMAIL_SEND_FAILED],
        );
      }
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }

      if (this.configService.emailProvider === 'smtp') {
        this.logger.error(
          `Failed to send SMTP email to ${to}: ${this.formatSmtpErrorReason(error)}`,
        );
      } else {
        this.logger.error(
          `Unexpected error sending email to ${to}: ${(error as Error)?.message || error}`,
          error instanceof Error ? error.stack : undefined,
        );
      }
      throw new AppException(
        HttpStatus.INTERNAL_SERVER_ERROR,
        ErrorCode.EMAIL_SEND_FAILED,
        ErrorMessages[ErrorCode.EMAIL_SEND_FAILED],
      );
    }
  }
}
