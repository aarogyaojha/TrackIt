'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  GitBranchIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  TicketIcon,
  UsersIcon,
} from 'lucide-react';
import { ROUTES } from '@/constants/app.constants';
import { useLogout } from '@/features/auth/api/useLogout';
import { useRequireAuth } from '@/features/auth/hooks/useRequireAuth';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useOrganizationMe } from '@/features/organization/api/useOrganizationMe';
import { useOverrideBrandColor } from '@/components/BrandThemeProvider';
import { DashboardShell } from '@/features/dashboard/components/DashboardShell';
import { DashboardSkeleton } from '@/components/skeletons/DashboardSkeleton';
import { SettingsSkeleton } from '@/components/skeletons/SettingsSkeleton';
import { TicketDetailSkeleton } from '@/components/skeletons/TicketDetailSkeleton';
import { TicketListSkeleton } from '@/components/skeletons/TicketListSkeleton';
import { WorkflowListSkeleton } from '@/components/skeletons/WorkflowListSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { NavItem } from '@/components/dashboard-nav/DashboardNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitializing } = useRequireAuth();
  const permissions = usePermissions();
  const { data: org } = useOrganizationMe(Boolean(user?.organizationId));
  useOverrideBrandColor(org?.brandColor ?? null, org?.accentColor ?? null);
  const { mutate: logout } = useLogout();

  const navItems = React.useMemo(() => {
    const items: NavItem[] = [
      { label: 'Overview', href: ROUTES.DASHBOARD, icon: LayoutDashboardIcon },
    ];
    if (permissions.canViewTickets) {
      items.push({ label: 'Tickets', href: ROUTES.TICKETS, icon: TicketIcon });
    }
    if (permissions.canViewWorkflows) {
      items.push({
        label: 'Workflows',
        href: ROUTES.WORKFLOWS,
        icon: GitBranchIcon,
      });
    }
    if (permissions.canViewUsers) {
      items.push({ label: 'Team', href: ROUTES.TEAM, icon: UsersIcon });
    }
    if (
      permissions.isOrgAdmin ||
      permissions.canViewQr ||
      permissions.canViewSubscription
    ) {
      items.push({
        label: 'Settings',
        href: ROUTES.SETTINGS,
        icon: SettingsIcon,
      });
    }
    return items;
  }, [permissions]);

  const handleLogout = () => {
    logout(undefined, {
      onSettled: () => {
        router.push(ROUTES.LOGIN);
      },
    });
  };

  if (isInitializing) {
    const renderRouteSkeleton = () => {
      if (pathname.startsWith(ROUTES.WORKFLOWS)) {
        return <WorkflowListSkeleton />;
      }
      if (pathname.startsWith(`${ROUTES.TICKETS}/`)) {
        return <TicketDetailSkeleton />;
      }
      if (pathname.startsWith(ROUTES.TICKETS)) {
        return <TicketListSkeleton />;
      }
      if (pathname.startsWith(ROUTES.SETTINGS)) {
        return <SettingsSkeleton />;
      }
      return <DashboardSkeleton />;
    };

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <header className="border-b border-border bg-card sticky top-0 z-40">
          <div className="flex h-20 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="hidden items-center gap-3 md:flex">
              <Skeleton className="h-8 w-28" />
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-10 w-24 rounded-full" />
            </div>
          </div>
        </header>
        <div className="flex flex-1">
          <aside className="hidden w-64 shrink-0 border-r border-border bg-card/50 p-4 md:block">
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-full rounded-xl" />
              ))}
            </div>
          </aside>
          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            {renderRouteSkeleton()}
          </main>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardShell
      user={user}
      onLogout={handleLogout}
      navItems={navItems}
    >
      {children}
    </DashboardShell>
  );
}
