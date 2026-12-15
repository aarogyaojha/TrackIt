export const APP_NAME = 'TrackIt';
export const BRAND_NAME = 'Qevyra';

export const EMAIL_SUPPORT_CONTACT_TODO =
  'TODO: add an approved support contact after one is available.';

export const EMAIL_FONT_STACK =
  '"Plus Jakarta Sans", Inter, Arial, Helvetica, sans-serif';
export const EMAIL_MONO_FONT_STACK =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

export const EMAIL_THEME = {
  light: {
    page: '#F5F3FF',
    card: '#FFFFFF',
    text: '#12123A',
    muted: '#5B5B7B',
    border: '#E4E0F5',
    primary: '#6D28D9',
    buttonText: '#FFFFFF',
    link: '#4F2FE0',
    codeBackground: '#F5F3FF',
  },
  dark: {
    page: '#0B0B1F',
    card: '#14143A',
    text: '#F5F3FF',
    muted: '#A5A3C7',
    border: '#2A2A5C',
    primary: '#7C3AED',
    link: '#A78BFA',
    codeBackground: '#1E1E4D',
  },
} as const;

export const EMAIL_DARK_MODE_CSS = `
@media (prefers-color-scheme: dark) {
  .email-page { background-color: ${EMAIL_THEME.dark.page} !important; }
  .email-card { background-color: ${EMAIL_THEME.dark.card} !important; border-color: ${EMAIL_THEME.dark.border} !important; }
  .email-heading, .email-text { color: ${EMAIL_THEME.dark.text} !important; }
  .email-muted { color: ${EMAIL_THEME.dark.muted} !important; }
  .email-divider { border-color: ${EMAIL_THEME.dark.border} !important; }
  .email-mark { background-color: ${EMAIL_THEME.dark.primary} !important; }
  .email-link { color: ${EMAIL_THEME.dark.link} !important; }
  .email-code { background-color: ${EMAIL_THEME.dark.codeBackground} !important; color: ${EMAIL_THEME.dark.text} !important; border-color: ${EMAIL_THEME.dark.border} !important; }
  .email-button { background-color: ${EMAIL_THEME.dark.primary} !important; color: ${EMAIL_THEME.light.buttonText} !important; }
}
@media only screen and (max-width: 480px) {
  .email-card-content { padding: 24px !important; }
  .email-card-header, .email-card-footer { padding-right: 24px !important; padding-left: 24px !important; }
}`;
