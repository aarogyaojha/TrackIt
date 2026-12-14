import * as React from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Logo } from '@/components/Logo';
import { AuthBrandPanel } from '@/features/auth/components/AuthBrandPanel';
import { ROUTES } from '@/constants/app.constants';
import { MARKETING_NAV_COPY } from '@/constants/marketing.constants';
import { AuthRouteTransition } from '@/features/auth/components/AuthRouteTransition';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen overflow-x-hidden bg-background lg:grid lg:grid-cols-2">
      <AuthBrandPanel />
      <section className="flex min-h-screen min-w-0 flex-col px-4 py-5 sm:px-8 lg:px-12 lg:py-8">
        <div className="flex items-center justify-between gap-3">
          <Link href={ROUTES.HOME} aria-label={MARKETING_NAV_COPY.HOME_LABEL} className="inline-flex lg:hidden">
            <Logo />
          </Link>
          <span className="lg:hidden" aria-hidden="true" />
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 items-center py-8">
          <AuthRouteTransition>{children}</AuthRouteTransition>
        </div>
      </section>
    </main>
  );
}
