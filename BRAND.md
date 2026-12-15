# Brand guide

## Direction

TrackIt uses a calm, clear, flat 2D visual style for service teams and their customers. Violet and indigo carry the brand; status colors stay semantic and lightly tinted. Keep layouts readable, borders subtle, and avoid decorative shadows or gradients outside the CTA/auth brand panels.

## Color tokens

Values are sourced from `apps/web/src/app/globals.css`.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#FFFFFF` | `#0B0B1F` | Page surface |
| `foreground` | `#12123A` | `#F5F3FF` | Main text |
| `card` | `#FFFFFF` | `#14143A` | Cards and popovers |
| `muted` | `#F5F3FF` | `#14143A` | Quiet surfaces |
| `muted-foreground` | `#5B5B7B` | `#A5A3C7` | Secondary text |
| `accent` | `#EDE9FE` | `#1E1E4D` | Tonal actions and selection |
| `primary` | `#6D28D9` | `#7C3AED` | Filled actions and indicators |
| `primary-text` | `#6D28D9` | `#A78BFA` | Violet text on light surfaces |
| `primary-foreground` | `#FFFFFF` | `#FFFFFF` | Text on primary fills |
| `border` | `#E4E0F5` | `#2A2A5C` | Cards and dividers |
| `input` | `#857FA8` | `#6666AD` | Form control border |
| `placeholder` | `#6B6B8A` | `#8A88AE` | Placeholder text |
| `ring` | `#7C3AED` | `#A78BFA` | Keyboard focus |
| `success` | `#15803D` | `#4ADE80` | Success feedback |
| `warning` | `#B45309` | `#FBBF24` | Warning feedback |
| `destructive` | `#DC2626` | `#F87171` | Errors and destructive actions |
| `overlay` | `#12123A` | `#000000` | Modal backdrop |
| `qr-background` | `#FFFFFF` | `#FFFFFF` | QR scan surface |

Status foreground/background pairs use `status-received`, `status-progress`, `status-ready`, `status-done`, and `status-cancelled` tokens. See their values in `globals.css`.

## Type and shape

- Body: Inter. Headings and logo text: Plus Jakarta Sans via `--font-heading`.
- Dark mode uses the `.dark` class through `next-themes`.
- Buttons and chips are pill-shaped. Cards use a 1px semantic border and `rounded-2xl`; inputs use `rounded-[10px]`.
- QR images keep a white background for scan reliability. Printable signage may use black/gray ink utilities in print mode.

## Buttons and status chips

- `default`: solid violet, white text, pill shape; reserve for the primary action on a screen.
- `tonal`: accent fill with `primary-text`, no border; use for repeated secondary actions.
- `outline`: semantic border, pill shape. `ghost`: no border, pill shape.
- `destructive-subtle`: quiet destructive action with destructive text and tinted hover.
- Buttons have visible focus, no shadow, and at least 44px touch height.
- `StatusChip` uses a category-specific tinted background and foreground, a leading dot, and the organization's customer-facing label.

| Category | Chip tone | Legacy key mapping |
| --- | --- | --- |
| `INITIAL` | received | `RECEIVED` → received |
| `IN_PROGRESS` | progress | `IN_PROGRESS` → progress |
| `READY` | ready | `READY` → ready |
| `COMPLETED` | done | `DELIVERED` → done |
| `CANCELLED` | cancelled | `CANCELLED` → cancelled |

## Controls and spacing

Reuse the named references in `globals.css`:

- `--control-h-touch`: 2.75rem (44px); `--control-h-desktop`: 2.5rem (40px).
- `--control-padding-x`: 0.75rem (12px).
- Button horizontal padding: `--control-button-padding-x-sm` 0.75rem, `--control-button-padding-x-default` 1rem, `--control-button-padding-x-lg` 2rem.
- `--field-label-gap`: 0.375rem (6px); `--field-gap`: 1rem (16px); `--field-gap-relaxed`: 1.25rem (20px).

## Motion

- Tokens: `--motion-fast` 150ms, `--motion-base` 220ms, `--motion-slow` 360ms; easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- Animate transform and opacity; color and background may transition for state changes. Do not animate width, height, top, or left.
- Honor `prefers-reduced-motion`; avoid blocking interaction and avoid looping motion except the marketing preview status cycle, which pauses for reduced motion.
- Keep customer ticket pages especially light on motion.

## Renaming the product

- Change the public product name in `apps/web/src/constants/app.constants.ts` (`APP_NAME`); page metadata, UI copy, and web email references should consume that constant.
- `BRAND_NAME` in the same file names the maker for “A product by” and “Powered by” copy.
- API email constants are separate in `apps/api/src/modules/email/email.theme.ts`; update them in a separately approved backend/email change. The final product name is not decided yet.
