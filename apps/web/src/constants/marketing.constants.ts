import { APP_NAME, BRAND_NAME } from './app.constants';
import { StatusCategory } from '@trackit/types';

export const MARKETING_NAV_COPY = {
  HOME_LABEL: `${APP_NAME} home`,
  MAIN_NAV_LABEL: 'Main navigation',
  FOOTER_NAV_LABEL: 'Footer navigation',
  HOW_IT_WORKS: 'How it works',
  FEATURES: 'Features',
  FAQ: 'FAQ',
  LOGIN: 'Log in',
  BOOK_DEMO: 'Book a demo',
  MENU: 'Open navigation menu',
  CLOSE_MENU: 'Close navigation menu',
} as const;

export const LANDING_COPY = {
  META_TITLE: `${APP_NAME} | Order tracking without the status calls`,
  META_DESCRIPTION:
    'Give customers a link to track service orders while your team gets on with the work.',
  HERO_TITLE: 'No more "is it ready?" calls.',
  HERO_DESCRIPTION:
    'Give every customer a link to track their order. Your team spends the day working, not answering the phone.',
  SEE_HOW: 'See how it works',
  SAMPLE_TICKET_CODE: 'TK-482910',
  SAMPLE_ITEM: 'Bike tune-up',
  SAMPLE_CURRENT_STATUS: 'Ready for pickup',
  SAMPLE_PROGRESS_STATUS: 'In progress',
  SAMPLE_STAGES: [
    { customerLabel: 'Checked in', customerDescription: 'Your item is with the team.', category: StatusCategory.INITIAL },
    { customerLabel: 'In progress', customerDescription: 'Work is underway.', category: StatusCategory.IN_PROGRESS },
    { customerLabel: 'Ready for pickup', customerDescription: 'The work is complete.', category: StatusCategory.READY },
    { customerLabel: 'Collected', customerDescription: 'Your item has been collected.', category: StatusCategory.COMPLETED },
  ],
  SAMPLE_TRACKING_LABEL: 'Order status',
  SAMPLE_UPDATED_LABEL: 'Customer tracking page',
  PROBLEM_TITLE: 'Same call, ten times a day',
  PROBLEMS: [
    'Status calls interrupt focused work.',
    'Customers have to ask for a simple update.',
    'Staff repeat the same answers throughout the day.',
  ],
  HOW_TITLE: 'A clearer update in three steps',
  HOW_STEPS: [
    {
      TITLE: 'Create a ticket',
      DESCRIPTION: 'Your team records the customer, item and starting stage.',
    },
    {
      TITLE: 'Share a link or QR',
      DESCRIPTION: 'Give the customer a tracking link or let them scan your counter QR.',
    },
    {
      TITLE: 'Show the current status',
      DESCRIPTION: 'Customers can check their order status from a browser.',
    },
  ],
  INDUSTRIES_TITLE: 'For the work your shop already does',
  INDUSTRIES: [
    'Garages',
    'Repair shops',
    'Tailors',
    'Dry cleaners',
    'Laundries',
    'Salons',
  ],
  FEATURES_TITLE: 'The essentials for smoother service',
  FEATURES: [
    {
      TITLE: 'Stages that fit your workflow',
      DESCRIPTION: 'Name the steps your team and customers use every day.',
    },
    {
      TITLE: 'A QR code for your counter',
      DESCRIPTION: 'Let customers open your tracking portal by scanning a code.',
    },
    {
      TITLE: 'Payment status at a glance',
      DESCRIPTION: 'Keep the amount paid and remaining balance with the ticket.',
    },
    {
      TITLE: 'Works in a phone browser',
      DESCRIPTION: 'Customers can check a shared link without installing an app.',
    },
    {
      TITLE: 'A dashboard for your team',
      DESCRIPTION: 'Create tickets and update their stages from one workspace.',
    },
  ],
  FAQ_TITLE: 'Frequently asked questions',
  FAQ: [
    {
      QUESTION: 'Do customers need an app?',
      ANSWER: 'No. The tracking page opens in a web browser from a link or QR code.',
    },
    {
      QUESTION: 'Can I use my own stage names?',
      ANSWER: 'Yes. You can configure workflow stages for your organization.',
    },
    {
      QUESTION: 'Does it work for a small shop?',
      ANSWER: 'Yes. A small team can create tickets and share their tracking links.',
    },
    {
      QUESTION: 'What if a customer has no smartphone?',
      ANSWER: 'Your team can share the ticket code so the customer can check later from a browser.',
    },
    {
      QUESTION: 'Is my data safe?',
      ANSWER: 'Public tracking pages show customer-facing ticket details; private staff and account details stay out of that view.',
    },
    {
      QUESTION: 'How long does setup take?',
      ANSWER: 'It depends on your workflow. You can create your organization and configure stages before adding tickets.',
    },
  ],
  FINAL_TITLE: 'Let customers check the status themselves.',
  FINAL_DESCRIPTION: 'Set up your workspace and give your team a clearer way to share updates.',
  FOOTER_DESCRIPTION: 'Order tracking for service teams and the customers they help.',
  FOOTER_ATTRIBUTION: `A product by ${BRAND_NAME}`,
  COPYRIGHT_SUFFIX: 'All rights reserved.',
  AUTH_PANEL_VALUE: 'Your team works. Customers know.',
  AUTH_PANEL_ATTRIBUTION: `A product by ${BRAND_NAME}`,
  AUTH_PANEL_NOTE: 'Customers see this, not a phone call.',
} as const;

