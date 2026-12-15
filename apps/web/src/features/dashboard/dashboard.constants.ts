import { APP_NAME } from '@/constants/app.constants';

export const DASHBOARD_COPY = {
  BADGE: 'Dashboard',
  LOGOUT_BUTTON: 'Log out',
  WELCOME_TITLE: `Welcome to ${APP_NAME}`,
  LOGGED_IN_AS: 'Logged in as',
  DEFAULT_USER_NAME: 'User',
  TOGGLE_MENU: 'Toggle navigation menu',
  CLOSE_MENU: 'Close menu',
  NAVIGATION_TITLE: 'Navigation',
} as const;
export const DASHBOARD_METRICS_COPY = {
  TOTAL_TITLE: 'Total Tickets',
  TOTAL_DESC: 'All tickets logged in organization',
  ACTIVE_TITLE: 'Active in Progress',
  ACTIVE_DESC: 'Tickets currently being processed',
  COMPLETED_TITLE: 'Completed & Delivered',
  COMPLETED_DESC: 'Successfully fulfilled tickets',
  CANCELLED_TITLE: 'Cancelled Orders',
  CANCELLED_DESC: 'Voided or cancelled tickets',
  COMPLETION_RATE: 'completion rate',
} as const;

export const DASHBOARD_WORKFLOW_COPY = {
  TITLE: 'Workflow Stage Pipeline',
  DESCRIPTION:
    'Live ticket distribution across custom stage sequences for active workflows.',
  WORKFLOW_SELECT_LABEL: 'Select Workflow',
  DEFAULT_BADGE: 'Default Workflow',
  TOTAL_WORKFLOW_TICKETS: 'tickets in workflow',
  NO_WORKFLOWS: 'No active workflows configured for this organization.',
  NO_TICKETS: 'No tickets currently assigned to this workflow.',
} as const;

export const DASHBOARD_TEAM_COPY = {
  TITLE: 'Team Member Performance',
  DESCRIPTION:
    'Staff workload distribution, tickets created, and completed service orders.',
  MEMBER_HEADER: 'Staff Member',
  ROLE_HEADER: 'Role',
  CREATED_HEADER: 'Created',
  COMPLETED_HEADER: 'Completed',
  UPDATES_HEADER: 'Status Actions',
  COLLECTED_HEADER: 'Collected',
  EMPTY: 'No staff members found.',
  SUMMARY_LABEL: 'Staff Contributors',
} as const;

export const DASHBOARD_ACTIVITY_COPY = {
  TITLE: 'Recent Ticket Activity',
  DESCRIPTION: 'Latest ticket progress and customer service items.',
  VIEW_ALL_BUTTON: 'View All Tickets',
  EMPTY: 'No recent ticket activity logged yet.',
  CODE_LABEL: 'Code',
  CUSTOMER_LABEL: 'Customer',
  ITEM_LABEL: 'Item',
} as const;

export const COUNTER_QR_COPY = {
  TITLE: 'Customer Live Tracking QR Code',
  DESCRIPTION:
    'Display this QR code at your front desk or service counter. Customers scan it with their phone to look up and track their service tickets in real time.',
  COUNTER_BADGE: 'Front Counter',
  SIGN_BADGE: 'Live Tracking',
  URL_LABEL: 'Live Tracking Portal URL',
  COPY_LINK_BUTTON: 'Copy Link',
  COPIED_BUTTON: 'Copied',
  COPY_LINK_SUCCESS: 'Tracking portal link copied to clipboard',
  OPEN_PORTAL_BUTTON: 'Open Portal',
  DOWNLOAD_BUTTON: 'Download QR',
  DOWNLOAD_SUCCESS: 'QR code image downloaded',
  PRINT_POSTER_BUTTON: 'Print Counter Stand',
  PRINT_DIALOG_TITLE: 'Print Counter Tracking Sign',
  PRINT_DIALOG_DESC:
    'Print this sign and place it on your service counter for customers to track their items.',
  PRINT_BUTTON: 'Print Signage',
  CLOSE_BUTTON: 'Close',
  INSTRUCTIONS: 'Scan to track your order',
  SUB_INSTRUCTIONS: 'Enter your ticket code or phone number to view live status and service progress.',
  FOOTER_BRAND_PREFIX: 'Powered by',
} as const;

export const DASHBOARD_REVENUE_COPY = {
  ALL_TITLE: 'Revenue & Payment Overview',
  ALL_DESCRIPTION:
    'Organization-wide billed value, collected payments, and outstanding balances.',
  TOTAL_BILLED_TITLE: 'Total Billed',
  TOTAL_BILLED_DESC: 'Combined price across priced tickets',
  TOTAL_COLLECTED_TITLE: 'Total Collected',
  TOTAL_COLLECTED_DESC: 'Payments received across all tickets',
  TOTAL_PENDING_TITLE: 'Pending Balance',
  TOTAL_PENDING_DESC: 'Remaining unpaid or partial balance',
  PAID_TICKETS_LABEL: 'Paid in Full',
  PARTIAL_TICKETS_LABEL: 'Half / Partial',
  UNPAID_TICKETS_LABEL: 'Not Paid',
  OWN_TITLE: 'My Collected Payments',
  OWN_DESCRIPTION:
    'Total payments you have personally collected and recorded.',
  OWN_COLLECTED_LABEL: 'Amount Collected by You',
  OWN_PAYMENTS_COUNT_LABEL: 'Recorded Payment Updates',
} as const;

export const DASHBOARD_ANALYTICS_COPY = {
  SECTION_TITLE: 'Ticket & Collection Trends',
  SECTION_DESCRIPTION:
    'Period-over-period throughput and payment activity in Nepal Time (Asia/Kathmandu).',
  RANGE_GROUP_LABEL: 'Analytics date range',
  PRESETS: [
    { value: 'today', label: 'Today' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: 'this-month', label: 'This month' },
    { value: 'last-month', label: 'Last month' },
    { value: 'custom', label: 'Custom' },
  ] as const,
  CUSTOM_APPLY_BUTTON: 'Apply range',
  CUSTOM_CANCEL_BUTTON: 'Cancel',
  CUSTOM_PICK_PROMPT: 'Select start and end dates (max 366 days).',
  SCOPE_BADGE_CURRENT: 'Current',
  SCOPE_BADGE_ALL_TIME: 'All time',
  KPI_CREATED_TITLE: 'Created',
  KPI_COMPLETED_TITLE: 'Completed',
  KPI_CANCELLED_TITLE: 'Cancelled',
  KPI_COMPLETION_RATE_TITLE: 'Completion Rate',
  KPI_COMPLETION_RATE_DESC: 'Cohort of tickets created in period',
  CHART_VOLUME_TITLE: 'Tickets Created vs Completed',
  CHART_VOLUME_DESC: 'Daily or weekly ticket intake compared with completions',
  CHART_COLLECTIONS_TITLE: 'Collected (payments received)',
  CHART_COLLECTIONS_DESC: 'Positive payment inflows recorded in the selected range',
  SERIES_CREATED_LABEL: 'Created',
  SERIES_COMPLETED_LABEL: 'Completed',
  SERIES_COLLECTED_LABEL: 'Collected (payments received)',
  VIEW_AS_TABLE: 'View as table',
  VIEW_AS_CHART: 'View as chart',
  TABLE_DATE_HEADER: 'Period',
  EMPTY_VOLUME_TITLE: 'No ticket activity in this range',
  EMPTY_VOLUME_DESC: 'No tickets were created or completed during the selected period.',
  EMPTY_COLLECTIONS_TITLE: 'No payments recorded in this range',
  EMPTY_COLLECTIONS_DESC: 'No positive payment inflows were recorded during the selected period.',
  ERROR_TITLE: 'Unable to load analytics',
  ERROR_DESC: 'Something went wrong while fetching analytics data.',
  RETRY_BUTTON: 'Retry',
} as const;
