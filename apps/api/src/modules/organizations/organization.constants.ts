export const ORGANIZATIONS_SWAGGER = {
  TAG: 'Organizations',
  REGISTER_SUMMARY: 'Register a new organization and admin user',
  REGISTER_DESCRIPTION:
    'Creates a new organization with a default status based on platform approval settings and registers the initial organization admin user.',
  REGISTER_CREATED_DESCRIPTION:
    'Organization and admin account registered successfully.',
  GET_ME_SUMMARY: 'Get the current user organization details',
  GET_ME_DESCRIPTION:
    'Fetches the organization record for the authenticated tenant user.',
  GET_ME_OK_DESCRIPTION: 'Organization profile fetched successfully.',
  LIST_SUMMARY: 'List all organizations (Superadmin only)',
  LIST_DESCRIPTION:
    'Retrieves a paginated list of organizations with optional status filtering.',
  LIST_OK_DESCRIPTION: 'Paginated list of organizations retrieved successfully.',
  GET_BY_ID_SUMMARY: 'Get organization by ID (Superadmin only)',
  GET_BY_ID_DESCRIPTION: 'Fetches details of a specific organization by its ID.',
  GET_BY_ID_OK_DESCRIPTION: 'Organization details retrieved successfully.',
  GET_CHECK_IN_QR_SUMMARY:
    'Get organization customer check-in QR code and URL',
  GET_CHECK_IN_QR_DESCRIPTION:
    'Retrieves printable counter QR code and public check-in URL for walk-in customers.',
  GET_CHECK_IN_QR_OK_DESCRIPTION:
    'Counter check-in QR code and URL retrieved successfully.',
  GET_ORG_QR_BY_ID_SUMMARY:
    'Get organization customer check-in QR code and URL (Superadmin only)',
  GET_ORG_QR_BY_ID_DESCRIPTION:
    'Retrieves printable counter QR code and public check-in URL for any organization by ID.',
  GET_ORG_QR_BY_ID_OK_DESCRIPTION:
    'Organization counter check-in QR code and URL retrieved successfully.',
  APPROVE_SUMMARY: 'Approve a pending organization (Superadmin only)',
  APPROVE_DESCRIPTION:
    'Transitions an organization status from PENDING to ACTIVE.',
  APPROVE_OK_DESCRIPTION: 'Organization approved successfully.',
  REJECT_SUMMARY: 'Reject a pending organization (Superadmin only)',
  REJECT_DESCRIPTION:
    'Transitions an organization status from PENDING to REJECTED.',
  REJECT_OK_DESCRIPTION: 'Organization rejected successfully.',
  SUSPEND_SUMMARY: 'Suspend an active organization (Superadmin only)',
  SUSPEND_DESCRIPTION:
    'Transitions an organization status from ACTIVE to SUSPENDED.',
  SUSPEND_OK_DESCRIPTION: 'Organization suspended successfully.',
  REACTIVATE_SUMMARY: 'Reactivate a suspended organization (Superadmin only)',
  REACTIVATE_DESCRIPTION:
    'Transitions an organization status from SUSPENDED to ACTIVE.',
  REACTIVATE_OK_DESCRIPTION: 'Organization reactivated successfully.',
  UPDATE_ME_THEME_SUMMARY: 'Update current organization brand color',
  UPDATE_ME_THEME_DESCRIPTION:
    'Updates the UI brand color for the authenticated organization, or resets to the platform default when null.',
  UPDATE_ME_THEME_OK_DESCRIPTION: 'Organization brand color updated successfully.',
  UPDATE_ORG_THEME_SUMMARY: 'Update organization brand color (Superadmin only)',
  UPDATE_ORG_THEME_DESCRIPTION:
    'Updates the UI brand color for any organization by ID, or resets to the platform default when null.',
  UPDATE_ORG_THEME_OK_DESCRIPTION: 'Organization brand color updated successfully.',
  LIST_QUERY_STATUS_DESCRIPTION: 'Optional status filter for listing organizations',
} as const;

export const MAX_SLUG_RETRIES = 5;
export const MIN_PASSWORD_LENGTH = 8;
/**
 * Bcrypt silently truncates passwords beyond 72 bytes. Setting a hard limit of 72
 * prevents misleading users into believing characters beyond 72 are part of the secret.
 */
export const MAX_PASSWORD_LENGTH = 72;
export const PASSWORD_PATTERN = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
export const PASSWORD_PATTERN_MESSAGE =
  'Password must contain at least one uppercase letter, one lowercase letter, and one number';

export const MIN_ORG_NAME_LENGTH = 2;
export const MAX_ORG_NAME_LENGTH = 100;
export const MIN_ADMIN_NAME_LENGTH = 2;
export const MAX_ADMIN_NAME_LENGTH = 100;

/**
 * Slugs reserved for internal top-level platform routes and endpoints.
 * Next.js resolves static routes before dynamic [orgSlug] segments —
 * a reserved-word slug would make an org's public tracking page permanently unreachable.
 */
export const RESERVED_SLUGS: string[] = [
  'login',
  'register',
  'dashboard',
  'superadmin',
  'api',
  'health',
  'public',
  't',
  'admin',
  'app',
  'www',
  '',
];

export const REGISTER_ORG_DTO_SWAGGER = {
  ORG_NAME_DESCRIPTION: 'Name of the organization',
  ORG_NAME_EXAMPLE: 'Apex Auto Repair',
  ADMIN_NAME_DESCRIPTION: 'Full name of the primary organization admin',
  ADMIN_NAME_EXAMPLE: 'John Doe',
  ADMIN_EMAIL_DESCRIPTION: 'Email address of the organization admin',
  ADMIN_EMAIL_EXAMPLE: 'admin@apexauto.com',
  ADMIN_PASSWORD_DESCRIPTION:
    'Admin password (at least 8 characters long)',
  ADMIN_PASSWORD_EXAMPLE: 'SuperSecret123!',
} as const;

export const UPDATE_ORG_THEME_DTO_SWAGGER = {
  BRAND_COLOR_DESCRIPTION:
    'Primary hex brand color (#RRGGBB) for this organization, or null to inherit the platform default',
  BRAND_COLOR_EXAMPLE: '#6D28D9',
  INVALID_COLOR_MESSAGE:
    'brandColor must be a valid 6-digit hex color (e.g. #6D28D9) or null',
  ACCENT_COLOR_DESCRIPTION:
    'Secondary/accent hex color (#RRGGBB) for this organization, or null to inherit the platform default',
  ACCENT_COLOR_EXAMPLE: '#3B28D6',
  INVALID_ACCENT_COLOR_MESSAGE:
    'accentColor must be a valid 6-digit hex color (e.g. #3B28D6) or null',
} as const;
