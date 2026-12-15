import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as nodemailer from 'nodemailer';
import * as React from 'react';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import { envValidationSchema } from '../../config/env.validation';
import { ErrorCode } from '../../constants';
import { EmailService } from './email.service';
import { TestEmailTemplate } from './templates/test-email.template';

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

describe('EmailService', () => {
  let service: EmailService;
  let configService: {
    emailProvider: 'resend' | 'smtp';
    resendApiKey: string | undefined;
    emailFrom: string | undefined;
    emailReplyTo: string | undefined;
    emailFromAddress: string;
    emailFromName: string;
    smtpHost: string;
    smtpPort: number;
    smtpSecure: boolean;
    smtpUser: string | undefined;
    smtpPass: string | undefined;
  };
  let mockSend: jest.Mock;
  let mockSendMail: jest.Mock;
  let mockVerify: jest.Mock;

  beforeEach(async () => {
    mockSend = jest.fn();
    mockSendMail = jest.fn();
    mockVerify = jest.fn().mockResolvedValue(true);
    (nodemailer.createTransport as jest.Mock).mockReset();
    (nodemailer.createTransport as jest.Mock).mockReturnValue({
      sendMail: mockSendMail,
      verify: mockVerify,
    });

    configService = {
      emailProvider: 'resend',
      resendApiKey: 're_test_key_123',
      emailFrom: undefined,
      emailReplyTo: undefined,
      emailFromAddress: 'notifications@trackit.local',
      emailFromName: 'TrackIt Test',
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      smtpSecure: true,
      smtpUser: undefined,
      smtpPass: undefined,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: AppConfigService,
          useValue: configService,
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);

    // Mock internal resend instance
    (service as unknown as { resend: { emails: { send: jest.Mock } } }).resend = {
      emails: {
        send: mockSend,
      },
    };
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('send (Resend)', () => {
    it('should successfully render template to html and send email via Resend', async () => {
      mockSend.mockResolvedValue({
        data: { id: 'email_test_id_123' },
        error: null,
      });

      const template = React.createElement(TestEmailTemplate, { name: 'Alice' });

      await expect(
        service.send('alice@example.com', 'Test Subject', template),
      ).resolves.toBeUndefined();

      expect(mockSend).toHaveBeenCalledTimes(1);
      const sendArgs = mockSend.mock.calls[0][0];
      expect(sendArgs.to).toBe('alice@example.com');
      expect(sendArgs.subject).toBe('Test Subject');
      expect(sendArgs.from).toBe('TrackIt Test <notifications@trackit.local>');
      expect(sendArgs.html).toContain('Alice');
      expect(sendArgs.text).toContain('Alice');
    });

    it('should throw AppException when Resend returns an error response', async () => {
      mockSend.mockResolvedValue({
        data: null,
        error: { message: 'Invalid API key or unverified domain', name: 'resend_error' },
      });

      const template = React.createElement(TestEmailTemplate, { name: 'Bob' });

      await expect(
        service.send('bob@example.com', 'Failed Subject', template),
      ).rejects.toThrow(AppException);
    });

    it('should throw AppException when Resend API call throws an unexpected error', async () => {
      mockSend.mockRejectedValue(new Error('Network connection timeout'));

      const template = React.createElement(TestEmailTemplate, { name: 'Charlie' });

      await expect(
        service.send('charlie@example.com', 'Network Error Subject', template),
      ).rejects.toThrow(AppException);
    });

    it('should throw AppException if Resend client or API key is not configured', async () => {
      const unconfiguredModule: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: AppConfigService,
            useValue: {
              ...configService,
              resendApiKey: undefined,
            },
          },
        ],
      }).compile();

      const unconfiguredService = unconfiguredModule.get<EmailService>(EmailService);
      const template = React.createElement(TestEmailTemplate, { name: 'Dave' });

      await expect(
        unconfiguredService.send('dave@example.com', 'No Key Subject', template),
      ).rejects.toThrow(AppException);
    });
  });

  describe('send (SMTP)', () => {
    const smtpSecret = 'super-secret-app-password-16ch';

    async function createSmtpService(
      overrides: Partial<typeof configService> = {},
    ): Promise<EmailService> {
      const smtpConfig = {
        ...configService,
        emailProvider: 'smtp' as const,
        smtpHost: 'smtp.gmail.com',
        smtpPort: 465,
        smtpSecure: true,
        smtpUser: 'pilot@gmail.com',
        smtpPass: smtpSecret,
        emailFrom: 'TrackIt <pilot@gmail.com>',
        emailReplyTo: 'support@trackit.local',
        ...overrides,
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: AppConfigService,
            useValue: smtpConfig,
          },
        ],
      }).compile();

      return module.get<EmailService>(EmailService);
    }

    it('creates nodemailer transport with timeouts and sends html + text with from and replyTo', async () => {
      const smtpService = await createSmtpService();
      mockSendMail.mockResolvedValue({ messageId: 'smtp_msg_1' });

      const template = React.createElement(TestEmailTemplate, { name: 'Eve' });
      await expect(
        smtpService.send('eve@example.com', 'SMTP Subject', template),
      ).resolves.toBeUndefined();

      expect(nodemailer.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: { user: 'pilot@gmail.com', pass: smtpSecret },
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
        }),
      );
      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const mailArgs = mockSendMail.mock.calls[0][0];
      expect(mailArgs.from).toBe('TrackIt <pilot@gmail.com>');
      expect(mailArgs.replyTo).toBe('support@trackit.local');
      expect(mailArgs.to).toBe('eve@example.com');
      expect(mailArgs.subject).toBe('SMTP Subject');
      expect(mailArgs.html).toContain('Eve');
      expect(mailArgs.text).toContain('Eve');
    });

    it('verifies SMTP transport on startup and does not crash if verify fails', async () => {
      const smtpService = await createSmtpService();
      await expect(smtpService.onModuleInit()).resolves.toBeUndefined();
      expect(mockVerify).toHaveBeenCalledTimes(1);

      mockVerify.mockRejectedValueOnce(new Error('535 5.7.8 Authentication failed'));
      await expect(smtpService.onModuleInit()).resolves.toBeUndefined();
    });

    it('throws AppException when SMTP config is incomplete', async () => {
      const incompleteService = await createSmtpService({ smtpPass: undefined });
      const template = React.createElement(TestEmailTemplate, { name: 'Frank' });

      await expect(
        incompleteService.send('frank@example.com', 'Missing Pass', template),
      ).rejects.toThrow(AppException);
      expect(mockSendMail).not.toHaveBeenCalled();
    });

    it('throws AppException on SMTP send failure and never logs smtpPass', async () => {
      const smtpService = await createSmtpService();
      const loggerErrorSpy = jest
        .spyOn(
          (smtpService as unknown as { logger: { error: jest.Mock } }).logger,
          'error',
        )
        .mockImplementation();

      mockSendMail.mockRejectedValue(
        new Error(`Unexpected error with password ${smtpSecret}`),
      );

      const template = React.createElement(TestEmailTemplate, { name: 'Grace' });
      try {
        await smtpService.send('grace@example.com', 'Fail Subject', template);
        fail('Expected AppException');
      } catch (err) {
        expect(err).toBeInstanceOf(AppException);
        const appException = err as AppException;
        expect(appException.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(appException.code).toBe(ErrorCode.EMAIL_SEND_FAILED);
        expect(appException.message).not.toContain(smtpSecret);
      }

      expect(loggerErrorSpy).toHaveBeenCalled();
      const loggedMessage = String(loggerErrorSpy.mock.calls[0][0]);
      expect(loggedMessage).not.toContain(smtpSecret);
    });
  });

  describe('envValidationSchema (EMAIL_PROVIDER=smtp)', () => {
    const baseEnv = {
      MONGODB_URI: 'mongodb://localhost:27017/trackit',
      JWT_ACCESS_SECRET: 'test-access-secret-123456',
      JWT_REFRESH_SECRET: 'test-refresh-secret-123456',
      EMAIL_PROVIDER: 'smtp',
    };

    it('reports missing SMTP_USER, SMTP_PASS, or EMAIL_FROM clearly', () => {
      const missingUser = envValidationSchema.validate({
        ...baseEnv,
        SMTP_PASS: 'secret',
        EMAIL_FROM: 'TrackIt <a@b.com>',
      });
      expect(missingUser.error?.message).toContain('SMTP_USER');

      const missingPass = envValidationSchema.validate({
        ...baseEnv,
        SMTP_USER: 'a@b.com',
        EMAIL_FROM: 'TrackIt <a@b.com>',
      });
      expect(missingPass.error?.message).toContain('SMTP_PASS');

      const missingFrom = envValidationSchema.validate({
        ...baseEnv,
        SMTP_USER: 'a@b.com',
        SMTP_PASS: 'secret',
      });
      expect(missingFrom.error?.message).toContain('EMAIL_FROM');

      const valid = envValidationSchema.validate({
        ...baseEnv,
        SMTP_USER: 'a@b.com',
        SMTP_PASS: 'secret',
        EMAIL_FROM: 'TrackIt <a@b.com>',
      });
      expect(valid.error).toBeUndefined();
    });
  });
});
