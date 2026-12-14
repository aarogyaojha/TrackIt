import Link from 'next/link';
import { APP_NAME, ROUTES } from '@/constants/app.constants';
import { LANDING_COPY, MARKETING_NAV_COPY } from '@/constants/marketing.constants';
import { Logo } from '@/components/Logo';

const FOOTER_LINKS = [
  { href: '#how-it-works', label: MARKETING_NAV_COPY.HOW_IT_WORKS },
  { href: '#features', label: MARKETING_NAV_COPY.FEATURES },
  { href: '#faq', label: MARKETING_NAV_COPY.FAQ },
  { href: ROUTES.LOGIN, label: MARKETING_NAV_COPY.LOGIN },
] as const;

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] min-w-0 flex-col gap-8">
        <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-3">
            <Link href={ROUTES.HOME} aria-label={MARKETING_NAV_COPY.HOME_LABEL} className="inline-flex">
              <Logo mark={<span className="size-2.5 rounded-sm bg-primary" />} />
            </Link>
            <p className="max-w-sm text-base leading-6 text-muted-foreground">
              {LANDING_COPY.FOOTER_DESCRIPTION}
            </p>
            <p className="text-sm font-medium text-foreground">
              {LANDING_COPY.FOOTER_ATTRIBUTION}
            </p>
          </div>
          <nav aria-label={MARKETING_NAV_COPY.FOOTER_NAV_LABEL} className="flex flex-wrap gap-x-6 gap-y-3">
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="border-t border-border pt-5 text-sm text-muted-foreground">
          © {currentYear} {APP_NAME}. {LANDING_COPY.COPYRIGHT_SUFFIX}
        </div>
      </div>
    </footer>
  );
}
