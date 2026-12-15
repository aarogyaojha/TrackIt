import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'provision')
    .default('development'),
  PORT: Joi.number().port().default(4000),
  MONGODB_URI: Joi.string().required(),
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
  JWT_ACCESS_SECRET: Joi.when('NODE_ENV', {
    is: 'production',
    then: Joi.string().min(32).required(),
    otherwise: Joi.string().min(16).required(),
  }),
  JWT_REFRESH_SECRET: Joi.when('NODE_ENV', {
    is: 'production',
    then: Joi.string().min(32).invalid(Joi.ref('JWT_ACCESS_SECRET')).required(),
    otherwise: Joi.string().min(16).required(),
  }),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  SUPERADMIN_EMAIL: Joi.string().email({ tlds: false }).optional(),
  SUPERADMIN_PASSWORD: Joi.string().min(8).optional(),
  RESEND_API_KEY: Joi.string().optional(),
  EMAIL_PROVIDER: Joi.string().valid('resend', 'smtp').default('resend'),
  EMAIL_FROM: Joi.when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.string().trim().min(1).required().messages({
      'any.required':
        'Missing required environment variable EMAIL_FROM when EMAIL_PROVIDER=smtp',
      'string.empty':
        'Missing required environment variable EMAIL_FROM when EMAIL_PROVIDER=smtp',
    }),
    otherwise: Joi.string().trim().optional(),
  }),
  EMAIL_REPLY_TO: Joi.string().trim().optional(),
  SMTP_HOST: Joi.string().trim().default('smtp.gmail.com'),
  SMTP_PORT: Joi.number().port().default(465),
  SMTP_SECURE: Joi.boolean().optional(),
  SMTP_USER: Joi.when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.string().trim().min(1).required().messages({
      'any.required':
        'Missing required environment variable SMTP_USER when EMAIL_PROVIDER=smtp',
      'string.empty':
        'Missing required environment variable SMTP_USER when EMAIL_PROVIDER=smtp',
    }),
    otherwise: Joi.string().trim().optional(),
  }),
  SMTP_PASS: Joi.when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.string().min(1).required().messages({
      'any.required':
        'Missing required environment variable SMTP_PASS when EMAIL_PROVIDER=smtp',
      'string.empty':
        'Missing required environment variable SMTP_PASS when EMAIL_PROVIDER=smtp',
    }),
    otherwise: Joi.string().optional(),
  }),
  EMAIL_FROM_ADDRESS: Joi.string().email({ tlds: false }).default('noreply@trackit.local'),
  EMAIL_FROM_NAME: Joi.string().default('TrackIt'),
});
