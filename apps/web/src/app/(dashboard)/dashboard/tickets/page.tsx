'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PlusIcon } from 'lucide-react';
import { TicketStatus } from '@trackit/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTickets } from '@/features/tickets/api/useTickets';
import { CreateTicketDialog } from '@/features/tickets/components/CreateTicketDialog';
import { TicketFiltersBar } from '@/features/tickets/components/TicketFiltersBar';
import { TicketCards } from '@/features/tickets/components/TicketCards';
import { TicketCardsSkeleton } from '@/features/tickets/components/TicketCardsSkeleton';
import { TICKETS_LIST_COPY } from '@/features/tickets/tickets.constants';

export default function TicketsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const statusParam = searchParams.get('status');
  const status = Object.values(TicketStatus).includes(statusParam as TicketStatus)
    ? (statusParam as TicketStatus)
    : undefined;
  const search = searchParams.get('search') || '';

  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useTickets({
    limit: 10,
    status,
    search,
  });

  const loadedPages = data?.pages.length ?? 0;
  const observerTarget = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (loadedPages < page && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [loadedPages, page, hasNextPage, isFetchingNextPage, fetchNextPage]);

  React.useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void fetchNextPage();
    }, { rootMargin: '300px' });

    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const updateUrl = React.useCallback(
    (newParams: {
      page?: number;
      status?: TicketStatus;
      search?: string;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (newParams.page !== undefined) {
        if (newParams.page <= 1) {
          params.delete('page');
        } else {
          params.set('page', String(newParams.page));
        }
      }

      if (newParams.status !== undefined) {
        if (!newParams.status) {
          params.delete('status');
        } else {
          params.set('status', newParams.status);
        }
      }

      if (newParams.search !== undefined) {
        const trimmed = newParams.search.trim();
        if (!trimmed) {
          params.delete('search');
        } else {
          params.set('search', trimmed);
        }
      }

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [searchParams, router, pathname],
  );

  React.useEffect(() => {
    if (loadedPages > page) updateUrl({ page: loadedPages });
  }, [loadedPages, page, updateUrl]);

  const handleSearchChange = (newSearch: string) => {
    updateUrl({ search: newSearch, page: 1 });
  };

  const handleStatusChange = (newStatus?: TicketStatus) => {
    updateUrl({ status: newStatus, page: 1 });
  };

  const tickets = data?.pages.flatMap((result) => result.data) || [];
  const meta = data?.pages[0]?.meta;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {TICKETS_LIST_COPY.TITLE}
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            {TICKETS_LIST_COPY.DESCRIPTION}
          </p>
        </div>

        <Button onClick={() => setCreateDialogOpen(true)} className="h-10 px-5 text-sm font-medium">
          <PlusIcon className="mr-1.5 size-4" />
          {TICKETS_LIST_COPY.CREATE_BUTTON}
        </Button>
      </div>

      <TicketFiltersBar
        search={search}
        status={status}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
      />

      {isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-center text-sm text-destructive">
          {error?.message || 'Failed to load tickets.'}
        </div>
      ) : (
        <div className="space-y-4">
          <TicketCards tickets={tickets} />

          {hasNextPage && (
            <div ref={observerTarget} className="space-y-4 py-2">
              {isFetchingNextPage ? (
                <TicketCardsSkeleton />
              ) : (
                <div className="flex justify-center">
                  <Button variant="outline" onClick={() => void fetchNextPage()}>
                    {TICKETS_LIST_COPY.LOAD_MORE}
                  </Button>
                </div>
              )}
            </div>
          )}
          {meta && (
            <p className="text-center text-xs text-muted-foreground">
              {TICKETS_LIST_COPY.SHOWING_TICKETS} {tickets.length} {TICKETS_LIST_COPY.OF_TICKETS} {meta.total}
            </p>
          )}
        </div>
      )}

      <CreateTicketDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
}
