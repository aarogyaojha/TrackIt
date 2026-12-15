import * as React from 'react';
import { Heading, Section, Text } from '@react-email/components';
import {
  APP_NAME,
  EMAIL_FONT_STACK,
  EMAIL_MONO_FONT_STACK,
  EMAIL_THEME,
} from '../email.theme';
import { EmailLayout } from './email-layout.template';

export interface OtpVerificationTemplateProps {
  name?: string;
  otp: string;
  expiryMinutes?: number;
}

export const OtpVerificationTemplate: React.FC<OtpVerificationTemplateProps> = ({
  name = 'User',
  otp,
  expiryMinutes = 10,
}) => (
  <EmailLayout
    preview={`Your ${APP_NAME} email verification code is inside.`}
    reasonReceived="You received this email because this address was used to create an account."
  >
    <Heading
      className="email-heading"
      style={{
        color: EMAIL_THEME.light.text,
        fontFamily: EMAIL_FONT_STACK,
        fontSize: '24px',
        fontWeight: 700,
        lineHeight: 1.3,
        margin: '0 0 20px',
      }}
    >
      Verify your email
    </Heading>
    <Text
      className="email-text"
      style={{
        color: EMAIL_THEME.light.text,
        fontFamily: EMAIL_FONT_STACK,
        fontSize: '16px',
        lineHeight: 1.6,
        margin: '0 0 16px',
      }}
    >
      Hello {name},
    </Text>
    <Text
      className="email-text"
      style={{
        color: EMAIL_THEME.light.text,
        fontFamily: EMAIL_FONT_STACK,
        fontSize: '16px',
        lineHeight: 1.6,
        margin: '0 0 24px',
      }}
    >
      Use this code to finish setting up your {APP_NAME} account.
    </Text>
    <Section
      className="email-code"
      style={{
        backgroundColor: EMAIL_THEME.light.codeBackground,
        border: `1px solid ${EMAIL_THEME.light.border}`,
        borderRadius: '12px',
        margin: '0 0 24px',
        padding: '20px 16px',
        textAlign: 'center',
      }}
    >
      <Text
        className="email-heading"
        style={{
          color: EMAIL_THEME.light.text,
          fontFamily: EMAIL_MONO_FONT_STACK,
          fontSize: '32px',
          fontWeight: 700,
          letterSpacing: '6px',
          lineHeight: 1.3,
          margin: 0,
        }}
      >
        {otp}
      </Text>
    </Section>
    <Text
      className="email-muted"
      style={{
        color: EMAIL_THEME.light.muted,
        fontFamily: EMAIL_FONT_STACK,
        fontSize: '14px',
        lineHeight: 1.6,
        margin: 0,
      }}
    >
      This code expires in {expiryMinutes} minutes. If you did not request it,
      you can ignore this email.
    </Text>
  </EmailLayout>
);
