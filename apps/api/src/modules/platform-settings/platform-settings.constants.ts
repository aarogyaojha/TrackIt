export const PLATFORM_SETTINGS_SWAGGER = {
  TAG: 'Platform Settings',
  GET_SUMMARY: 'Get platform settings',
  GET_DESCRIPTION:
    'Fetches global platform settings including organization approval requirement (Superadmin only).',
  GET_OK_DESCRIPTION: 'Platform settings fetched successfully.',
  GET_PUBLIC_THEME_SUMMARY: 'Get public platform default theme',
  GET_PUBLIC_THEME_DESCRIPTION:
    'Fetches the default platform brand color for unauthenticated and non-tenant pages.',
  GET_PUBLIC_THEME_OK_DESCRIPTION: 'Platform default theme fetched successfully.',
  UPDATE_SUMMARY: 'Update platform settings',
  UPDATE_DESCRIPTION:
    'Updates global platform settings such as organization approval requirement and default brand color (Superadmin only).',
  UPDATE_OK_DESCRIPTION: 'Platform settings updated successfully.',
} as const;

export const PLATFORM_SETTINGS_DTO_SWAGGER = {
  REQUIRE_ORG_APPROVAL_DESCRIPTION:
    'Whether new organizations require superadmin approval before becoming active',
  REQUIRE_ORG_APPROVAL_EXAMPLE: true,
  DEFAULT_BRAND_COLOR_DESCRIPTION:
    'Default hex brand color (#RRGGBB) applied across the platform when an organization has not set a custom color',
  DEFAULT_BRAND_COLOR_EXAMPLE: '#6D28D9',
  INVALID_COLOR_MESSAGE:
    'defaultBrandColor must be a valid 6-digit hex color (e.g. #6D28D9)',
  DEFAULT_ACCENT_COLOR_DESCRIPTION:
    'Default secondary/accent hex color (#RRGGBB) applied across the platform when an organization has not set a custom color',
  DEFAULT_ACCENT_COLOR_EXAMPLE: '#3B28D6',
  INVALID_ACCENT_COLOR_MESSAGE:
    'defaultAccentColor must be a valid 6-digit hex color (e.g. #3B28D6)',
} as const;
