import * as React from 'react';
import { Heading, Text } from '@react-email/components';
import {
  APP_NAME,
  EMAIL_FONT_STACK,
  EMAIL_THEME,
} from '../email.theme';
import { EmailLayout } from './email-layout.template';

export interface TestEmailProps {
  name?: string;
}

export const TestEmailTemplate: React.FC<TestEmailProps> = ({
  name = 'User',
}) => (
  <EmailLayout
    preview={`This is a test email from ${APP_NAME}.`}
    reasonReceived="You received this email as part of an email delivery test."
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
      Test Email
    </Heading>
    <Text
      className="email-text"
      style={{
        color: EMAIL_THEME.light.text,
        fontFamily: EMAIL_FONT_STACK,
        fontSize: '16px',
        lineHeight: 1.6,
        margin: 0,
      }}
    >
      {`Hello ${name}, this is a test email from ${APP_NAME}.`}
    </Text>
  </EmailLayout>
);
