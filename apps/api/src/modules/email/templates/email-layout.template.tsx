import * as React from 'react';
import {
  Body,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components';
import {
  APP_NAME,
  BRAND_NAME,
  EMAIL_DARK_MODE_CSS,
  EMAIL_FONT_STACK,
  EMAIL_THEME,
} from '../email.theme';

interface EmailLayoutProps {
  preview: string;
  reasonReceived: string;
  children: React.ReactNode;
}

export function EmailLayout({
  preview,
  reasonReceived,
  children,
}: EmailLayoutProps) {
  return (
    <Html>
      <Head>
        <style>{EMAIL_DARK_MODE_CSS}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body
        className="email-page"
        style={{
          backgroundColor: EMAIL_THEME.light.page,
          fontFamily: EMAIL_FONT_STACK,
          margin: 0,
          padding: '24px 16px',
        }}
      >
        <Container
          style={{
            boxSizing: 'border-box',
            maxWidth: '600px',
            width: '100%',
            margin: '0 auto',
          }}
        >
          <Section
            className="email-card"
            style={{
              backgroundColor: EMAIL_THEME.light.card,
              border: `1px solid ${EMAIL_THEME.light.border}`,
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            <Section className="email-card-header" style={{ padding: '28px 32px 20px' }}>
              <Row>
                <Column width="18" style={{ verticalAlign: 'middle' }}>
                  {/* TODO(brand asset): Replace this square with the hosted logo image when its URL is available. */}
                  <div
                    className="email-mark"
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '3px',
                      backgroundColor: EMAIL_THEME.light.primary,
                    }}
                  />
                </Column>
                <Column style={{ verticalAlign: 'middle' }}>
                  <Text
                    className="email-heading"
                    style={{
                      color: EMAIL_THEME.light.text,
                      fontFamily: EMAIL_FONT_STACK,
                      fontSize: '18px',
                      fontWeight: 700,
                      lineHeight: 1.3,
                      margin: 0,
                    }}
                  >
                    {APP_NAME}
                  </Text>
                </Column>
              </Row>
            </Section>

            <Hr
              className="email-divider"
              style={{ borderColor: EMAIL_THEME.light.border, borderTop: 0, margin: 0 }}
            />

            <Section className="email-card-content" style={{ padding: '32px' }}>
              {children}
            </Section>

            <Hr
              className="email-divider"
              style={{ borderColor: EMAIL_THEME.light.border, borderTop: 0, margin: 0 }}
            />

            <Section className="email-card-footer" style={{ padding: '20px 32px 24px' }}>
              <Text
                className="email-muted"
                style={{
                  color: EMAIL_THEME.light.muted,
                  fontFamily: EMAIL_FONT_STACK,
                  fontSize: '12px',
                  lineHeight: 1.6,
                  margin: '0 0 8px',
                }}
              >
                Sent by {APP_NAME}, a product by {BRAND_NAME}.
              </Text>
              <Text
                className="email-muted"
                style={{
                  color: EMAIL_THEME.light.muted,
                  fontFamily: EMAIL_FONT_STACK,
                  fontSize: '12px',
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                {reasonReceived}
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
