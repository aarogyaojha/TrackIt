'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { MenuIcon, XIcon } from 'lucide-react';
import type { AuthUser } from '@/lib/redux/authSlice';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Logo } from '@/components/Logo';
import { DashboardNav, NavItem } from '@/components/dashboard-nav/DashboardNav';
import { DASHBOARD_COPY } from '../dashboard.constants';
import { formatRoleName } from '@/lib/utils';

export interface DashboardShellProps {
  user: AuthUser | null;
  onLogout: () => void;
  navItems: NavItem[];
  portalLabel?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  onLogout,
  navItems,
  portalLabel = DASHBOARD_COPY.BADGE,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileDrawerMounted, setMobileDrawerMounted] = React.useState(false);
  const pathname = usePathname();

  // Adjust state during rendering when route changes (React recommended pattern)
  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  // Close mobile drawer on Escape key press
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    if (mobileOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [mobileOpen]);

  React.useEffect(() => {
    if (mobileOpen) return;
    const timeout = window.setTimeout(() => setMobileDrawerMounted(false), 220);
    return () => window.clearTimeout(timeout);
  }, [mobileOpen]);

  const openMobileDrawer = () => {
    setMobileDrawerMounted(true);
    setMobileOpen(true);
  };

  // Lock body scroll when mobile drawer is open
  React.useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="flex h-20 w-full min-w-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            {/* Mobile Hamburger Menu Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden -ml-2 size-10 text-muted-foreground hover:text-foreground"
              onClick={() => mobileOpen ? setMobileOpen(false) : openMobileDrawer()}
              aria-label={mobileOpen ? DASHBOARD_COPY.CLOSE_MENU : DASHBOARD_COPY.TOGGLE_MENU}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </Button>

            <Logo className="shrink-0 text-lg sm:text-xl" />
            <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary-text">
              {portalLabel}
            </span>
          </div>

          {/* Desktop Right Bar (User info, Theme, Logout) */}
          <div className="hidden min-w-0 items-center gap-3 md:flex lg:gap-4">
            {user && (
              <div className="min-w-0 max-w-48 text-right text-sm">
                <p className="truncate font-semibold text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatRoleName(user.role)}
                </p>
              </div>
            )}
            <ThemeToggle className="size-10" />
            <Separator orientation="vertical" className="h-8" />
            <Button
              variant="outline"
              size="sm"
              className="h-10 px-4 text-sm font-medium"
              onClick={onLogout}
            >
              {DASHBOARD_COPY.LOGOUT_BUTTON}
            </Button>
          </div>

          {/* Mobile Right Bar (Theme Toggle) */}
          <div className="flex md:hidden items-center space-x-2">
            <ThemeToggle className="size-10" />
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileDrawerMounted && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop overlay */}
          <div
            className={`fixed inset-0 bg-overlay/50 backdrop-blur-xs transition-opacity duration-[var(--motion-fast)] ${mobileOpen ? 'animate-in fade-in-0 opacity-100' : 'pointer-events-none opacity-0'}`}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer content */}
          <div className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-card border-r border-border p-6 shadow-2xl flex flex-col justify-between transition-[opacity,transform] duration-[var(--motion-base)] ease-[var(--motion-easing)] ${mobileOpen ? 'animate-in fade-in-0 zoom-in-95 opacity-100 scale-100' : 'pointer-events-none opacity-0 scale-[0.97]'}`}>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex min-w-0 items-center gap-2">
                  <Logo className="shrink-0 text-lg" />
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary-text">
                    {portalLabel}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 -mr-2 text-muted-foreground hover:text-foreground"
                  onClick={() => setMobileOpen(false)}
                  aria-label={DASHBOARD_COPY.CLOSE_MENU}
                >
                  <XIcon className="size-5" />
                </Button>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">
                  {DASHBOARD_COPY.NAVIGATION_TITLE}
                </p>
                <DashboardNav
                  items={navItems}
                  onItemClick={() => setMobileOpen(false)}
                />
              </div>
            </div>

            {/* Mobile User Profile & Logout */}
            <div className="pt-4 border-t border-border space-y-3">
              {user && (
                <div className="text-sm px-1">
                  <p className="font-semibold text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatRoleName(user.role)}
                  </p>
                </div>
              )}
              <Button
                variant="outline"
                className="w-full justify-center h-10 text-sm font-medium text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
              >
                {DASHBOARD_COPY.LOGOUT_BUTTON}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex w-full min-w-0 flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 md:flex-row lg:gap-8 lg:px-8">
        <aside className="hidden md:block w-56 lg:w-64 shrink-0">
          <div className="sticky top-28">
            <DashboardNav items={navItems} />
          </div>
        </aside>
        <main className="flex-1 min-w-0">
          <div key={pathname} className="page-enter-motion">{children}</div>
        </main>
      </div>
    </div>
  );
}
