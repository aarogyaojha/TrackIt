export type EmailProvider = 'resend' | 'smtp';

export interface AppConfig {
  nodeEnv: string;
  port: number;
  mongodbUri: string;
  corsOrigin: string;
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  superadminEmail?: string;
  superadminPassword?: string;
  resendApiKey?: string;
  emailProvider: EmailProvider;
  emailFrom?: string;
  emailReplyTo?: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser?: string;
  smtpPass?: string;
  emailFromAddress: string;
  emailFromName: string;
}

export const configuration = (): AppConfig => {
  const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
  const smtpSecure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : smtpPort === 465;

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '4000', 10),
    mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/trackit',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || '',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    superadminEmail: process.env.SUPERADMIN_EMAIL,
    superadminPassword: process.env.SUPERADMIN_PASSWORD,
    resendApiKey: process.env.RESEND_API_KEY,
    emailProvider:
      process.env.EMAIL_PROVIDER === 'smtp' ? 'smtp' : 'resend',
    emailFrom: process.env.EMAIL_FROM || undefined,
    emailReplyTo: process.env.EMAIL_REPLY_TO || undefined,
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort,
    smtpSecure,
    smtpUser: process.env.SMTP_USER || undefined,
    smtpPass: process.env.SMTP_PASS || undefined,
    emailFromAddress:
      process.env.EMAIL_FROM_ADDRESS || 'noreply@trackit.local',
    emailFromName: process.env.EMAIL_FROM_NAME || 'TrackIt',
  };
};

export default configuration;
