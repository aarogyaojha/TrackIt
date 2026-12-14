'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';

const AUTH_PATHS = new Set(['/login', '/register', '/verify-email']);

export function AuthRouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leavingPathname, setLeavingPathname] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [pathname]);

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as HTMLElement).closest('a[href]');
    if (!(anchor instanceof HTMLAnchorElement)) return;
    const destination = new URL(anchor.href, window.location.href);
    if (destination.origin !== window.location.origin || !AUTH_PATHS.has(destination.pathname) || destination.pathname === pathname) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    setLeavingPathname(pathname);
    timer.current = setTimeout(() => router.push(`${destination.pathname}${destination.search}${destination.hash}`), 150);
  };

  return <div onClickCapture={handleClickCapture} key={pathname} className={leavingPathname === pathname ? 'auth-form-exit' : 'auth-form-enter'}>{children}</div>;
}
