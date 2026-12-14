'use client';

import * as React from 'react';
import Link from 'next/link';
import { MenuIcon, SparklesIcon, XIcon } from 'lucide-react';
import { ROUTES } from '@/constants/app.constants';
import { LANDING_COPY, MARKETING_NAV_COPY } from '@/constants/marketing.constants';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Logo } from '@/components/Logo';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '#how-it-works', label: MARKETING_NAV_COPY.HOW_IT_WORKS },
  { href: '#features', label: MARKETING_NAV_COPY.FEATURES },
  { href: '#faq', label: MARKETING_NAV_COPY.FAQ },
] as const;

function LogoMark() {
  return <SparklesIcon className="size-4 text-primary" aria-hidden="true" />;
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const logo = <Logo mark={<LogoMark />} />;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-20">
        <Link href={ROUTES.HOME} aria-label={MARKETING_NAV_COPY.HOME_LABEL} className="shrink-0">
          {logo}
        </Link>

        <nav aria-label={MARKETING_NAV_COPY.MAIN_NAV_LABEL} className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <ThemeToggle />
          <Link
            href={ROUTES.LOGIN}
            className={cn(buttonVariants({ variant: 'ghost' }), 'px-3')}
          >
            {MARKETING_NAV_COPY.LOGIN}
          </Link>
          <Link
            href={ROUTES.REGISTER}
            className={buttonVariants({ variant: 'default' })}
          >
            {MARKETING_NAV_COPY.BOOK_DEMO}
          </Link>
        </div>

        <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <DialogTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label={MARKETING_NAV_COPY.MENU}
                aria-expanded={mobileMenuOpen}
              />
            }
          >
            <MenuIcon className="size-5" />
          </DialogTrigger>
          <DialogContent
            showCloseButton={false}
            className="fixed inset-y-0 right-0 left-auto top-0 h-dvh max-h-dvh w-[calc(100vw-2rem)] max-w-80 translate-x-0 translate-y-0 rounded-none rounded-l-2xl p-5 lg:hidden"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
              {logo}
              <DialogClose
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={MARKETING_NAV_COPY.CLOSE_MENU}
                  />
                }
              >
                <XIcon className="size-5" />
              </DialogClose>
            </div>

            <nav aria-label={MARKETING_NAV_COPY.MAIN_NAV_LABEL} className="flex flex-col gap-2 py-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium text-foreground hover:bg-muted"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {LANDING_COPY.FOOTER_ATTRIBUTION}
                </span>
                <ThemeToggle />
              </div>
              <Link
                href={ROUTES.LOGIN}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(buttonVariants({ variant: 'ghost' }), 'w-full')}
              >
                {MARKETING_NAV_COPY.LOGIN}
              </Link>
              <Link
                href={ROUTES.REGISTER}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(buttonVariants({ variant: 'default' }), 'w-full')}
              >
                {MARKETING_NAV_COPY.BOOK_DEMO}
              </Link>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
