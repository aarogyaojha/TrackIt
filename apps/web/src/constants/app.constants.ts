export const APP_NAME = 'TrackIt';
export const BRAND_NAME = 'Qevyra';

export const APP_TAGLINE =
  'Multi-tenant ticketing and status-tracking SaaS for service businesses';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_EMAIL: '/verify-email',
  DASHBOARD: '/dashboard',
  TICKETS: '/dashboard/tickets',
  WORKFLOWS: '/dashboard/workflows',
  TEAM: '/dashboard/team',
  SETTINGS: '/dashboard/settings',
  SUPERADMIN: '/superadmin',
  SUPERADMIN_ORGANIZATIONS: '/superadmin/organizations',
  SUPERADMIN_ROLES: '/superadmin/roles',
  SUPERADMIN_PLANS: '/superadmin/plans',
  SUPERADMIN_SETTINGS: '/superadmin/settings',
} as const;

export const MARKETING_COPY = {
  LOGIN_LINK: 'Log in',
  REGISTER_BUTTON: 'Register',
  TOGGLE_MENU: 'Toggle navigation menu',
  CLOSE_MENU: 'Close menu',
} as const;
